import { describe, expect, test } from "bun:test"
import { createFakeCanvas, installFakeDom, resetFakeSerial } from "./fake-canvas.test-helper"
import {
  clampSerial,
  dentAt,
  formatSerial,
  nextSerial,
  paintLidWear,
  paintPrintWear,
  paintWearBump,
  parseSerial,
  serialDraft,
  SERIAL_MAX,
  SERIAL_MIN,
  tierOf,
  WEAR_MAX,
  wearFloat,
  wearPlan,
} from "./wear"

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)
const serials = Array.from({ length: 400 }, (_, i) => i * 250 + 1)

describe("wear float and tiers", () => {
  test("stays below the worst tier and is deterministic", () => {
    for (const s of serials) {
      const f = wearFloat(s)
      expect(f).toBeGreaterThanOrEqual(0)
      expect(f).toBeLessThan(WEAR_MAX)
      expect(wearFloat(s)).toBe(f)
    }
  })

  test("every tier shows up across serials, Well-Worn and Battle-Scarred never", () => {
    const tiers = new Set(serials.map((s) => tierOf(wearFloat(s))))
    expect([...tiers].toSorted()).toEqual(["factory-new", "field-tested", "minimal-wear"])
  })

  test("tier boundaries follow the float", () => {
    expect(tierOf(0)).toBe("factory-new")
    expect(tierOf(0.0699)).toBe("factory-new")
    expect(tierOf(0.07)).toBe("minimal-wear")
    expect(tierOf(0.15)).toBe("field-tested")
    expect(tierOf(0.9)).toBe("field-tested")
  })
})

describe("serials", () => {
  test("clamp and parse", () => {
    expect(clampSerial(0)).toBe(SERIAL_MIN)
    expect(clampSerial(1e9)).toBe(SERIAL_MAX)
    expect(clampSerial(Number.NaN)).toBe(SERIAL_MIN)
    expect(clampSerial(12.9)).toBe(12)
    expect(parseSerial("")).toBeNull()
    expect(parseSerial("abc")).toBeNull()
    expect(parseSerial("0042")).toBe(42)
    expect(parseSerial("1234567")).toBe(12345)
    expect(parseSerial("‮7\u00008")).toBe(78)
    expect(formatSerial(42)).toBe("No. 00042")
  })

  test("next serial is in range, different and deterministic", () => {
    for (const s of serials) {
      const n = nextSerial(s)
      expect(n).toBeGreaterThanOrEqual(SERIAL_MIN)
      expect(n).toBeLessThanOrEqual(SERIAL_MAX)
      expect(n).not.toBe(s)
      expect(nextSerial(s)).toBe(n)
    }
  })
})

describe("wear plan", () => {
  test("is deterministic and scales with the float", () => {
    const plans = serials.map((s) => wearPlan(s))
    for (const p of plans) {
      expect(JSON.stringify(wearPlan(p.serial))).toBe(JSON.stringify(p))
      if (p.tier === "factory-new") {
        expect(p.dents).toHaveLength(0)
        expect(p.chips).toHaveLength(0)
        expect(p.scratches.length).toBeLessThanOrEqual(6)
      }
      expect(p.dents.length).toBeLessThanOrEqual(3)
      for (const d of p.dents) {
        expect(d.depth).toBeGreaterThan(0)
        expect(d.depth).toBeLessThanOrEqual(0.03)
        expect(d.v).toBeGreaterThanOrEqual(0.2)
        expect(d.v).toBeLessThanOrEqual(0.8)
      }
      for (const s of p.scratches) {
        expect(s.u).toBeGreaterThanOrEqual(0)
        expect(s.u).toBeLessThan(1)
        expect(Number.isFinite(s.length + s.angle + s.width + s.alpha)).toBe(true)
      }
    }
    const worn = plans.filter((p) => p.tier === "field-tested")
    const fresh = plans.filter((p) => p.tier === "factory-new")
    expect(avg(worn.map((p) => p.scratches.length))).toBeGreaterThan(avg(fresh.map((p) => p.scratches.length)))
    expect(worn.some((p) => p.dents.length > 0)).toBe(true)
  })

  test("different serials give different cans", () => {
    const keys = new Set(serials.slice(0, 50).map((s) => JSON.stringify(wearPlan(s).scratches)))
    expect(keys.size).toBe(50)
  })
})

describe("dent field", () => {
  const dent = { u: 0.5, v: 0.5, sigmaU: 0.1, sigmaV: 0.1, depth: 0.02 }
  test("is deepest at the centre, symmetric and gone far away", () => {
    const len = 5
    const centre = dentAt([dent], 0.5, 2.5, len)
    expect(centre.depth).toBeCloseTo(0.02, 10)
    expect(centre.du).toBeCloseTo(0, 10)
    expect(centre.dv).toBeCloseTo(0, 10)
    const left = dentAt([dent], 0.49, 2.5, len)
    const right = dentAt([dent], 0.51, 2.5, len)
    expect(left.depth).toBeCloseTo(right.depth, 12)
    expect(left.du).toBeCloseTo(-right.du, 12)
    expect(dentAt([dent], 0, 2.5, len).depth).toBe(0)
  })

  test("wraps around the seam", () => {
    const seam = { ...dent, u: 0.995 }
    expect(dentAt([seam], 0.005, 2.5, 5).depth).toBeCloseTo(dentAt([seam], 0.985, 2.5, 5).depth, 12)
  })

  test("gradient matches a finite difference", () => {
    const h = 1e-6
    const at = (u: number, sv: number) => dentAt([dent], u, sv, 5).depth
    const f = dentAt([dent], 0.52, 2.45, 5)
    const du = (at(0.52 + h / (Math.PI * 2), 2.45) - at(0.52 - h / (Math.PI * 2), 2.45)) / (2 * h)
    const dv = (at(0.52, 2.45 + h) - at(0.52, 2.45 - h)) / (2 * h)
    expect(f.du).toBeCloseTo(du, 5)
    expect(f.dv).toBeCloseTo(dv, 5)
  })
})

describe("wear painters", () => {
  test("draw deterministically for every tier and stay finite", () => {
    const dom = installFakeDom()
    try {
      for (const s of [1, 42, 4217, 99999, ...serials.slice(0, 30)]) {
        const plan = wearPlan(s)
        const run = () => {
          resetFakeSerial()
          const calls: string[] = []
          const print = createFakeCanvas(1024, 768, calls)
          const bump = createFakeCanvas(512, 384, calls)
          const grain = createFakeCanvas(512, 384, calls)
          const lidBump = createFakeCanvas(512, 512, calls)
          paintPrintWear(print.getContext("2d"), 1024, 768, plan, "#d9dde2")
          paintWearBump(bump.getContext("2d"), grain as unknown as HTMLCanvasElement, 512, 384, plan)
          paintLidWear(lidBump.getContext("2d"), 512, plan)
          return calls
        }
        const a = run()
        expect(run()).toEqual(a)
        expect(a.some((c) => c.includes("!"))).toBe(false)
        expect(a.filter((c) => c === "save()").length).toBe(a.filter((c) => c === "restore()").length)
      }
    } finally {
      dom.restore()
    }
  })
})

describe("serial draft", () => {
  test.each([
    ["No. 00042", "00042", 42],
    ["0", "0", 1],
    ["", "", null],
    ["123456789", "12345", 12345],
    ["‮9\u0000", "9", 9],
  ])("%p", (input, text, serial) => {
    expect(serialDraft(input)).toEqual({ text, serial })
  })
})

describe("tier stories", () => {
  test("the story serials show the tier they are named after", () => {
    expect(tierOf(wearFloat(7))).toBe("factory-new")
    expect(tierOf(wearFloat(15))).toBe("minimal-wear")
    expect(tierOf(wearFloat(5))).toBe("field-tested")
  })
})
