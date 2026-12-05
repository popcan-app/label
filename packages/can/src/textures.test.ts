import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { DEFAULT_STATE, FLAVOURS, LID_IDS, chooseFlavour, type CanState, type FlavourChoice } from "./catalog"
import { createFakeCanvas, installFakeDom, resetFakeSerial } from "./fake-canvas.test-helper"
import { PRINT_LENGTH } from "./geometry"
import {
  BOTTOM_SIZE,
  GRAIN_SIZE,
  LETTERING_BOX,
  LID_SIZE,
  PRINT_SIZE,
  createPatternCache,
  paintBottom,
  paintFlavourThumb,
  paintGrain,
  paintLid,
  paintPrint,
  stampPlacement,
  stampRows,
} from "./textures"

let dom: ReturnType<typeof installFakeDom>
beforeAll(() => {
  dom = installFakeDom([])
})
afterAll(() => dom.restore())

const canvas = (w: number, h: number, calls: string[]) => createFakeCanvas(w, h, calls) as unknown as HTMLCanvasElement

const LONG = "W".repeat(24)
const states: [string, CanState][] = [
  ["default", DEFAULT_STATE],
  ["long", { ...DEFAULT_STATE, text: LONG, lidText: "M".repeat(32), bottomText: "LOT 0042 BEST BEFORE 2030" }],
  ["unbroken", { ...DEFAULT_STATE, bottomText: "X".repeat(24) }],
  ["empty", { ...DEFAULT_STATE, text: "", lidText: "", bottomText: "" }],
  ["blank", { ...DEFAULT_STATE, text: "   ", lidText: " ", bottomText: "  " }],
  ["solid light", { ...DEFAULT_STATE, flavour: "solid", color: "#E9ECEF" }],
  ["solid dark", { ...DEFAULT_STATE, flavour: "solid", color: "#1C1D22" }],
  ...LID_IDS.map((lid): [string, CanState] => [`lid ${lid}`, { ...DEFAULT_STATE, lid }]),
  ...FLAVOURS.map((f): [string, CanState] => [`flavour ${f.id}`, chooseFlavour(DEFAULT_STATE, f.id)]),
]

function paintAll(state: CanState): string[] {
  resetFakeSerial()
  const calls: string[] = []
  paintPrint(canvas(PRINT_SIZE.width, PRINT_SIZE.height, calls), state, 4.8, createPatternCache())
  paintBottom(canvas(BOTTOM_SIZE, BOTTOM_SIZE, calls), state)
  paintLid(canvas(LID_SIZE, LID_SIZE, calls), canvas(LID_SIZE, LID_SIZE, calls), state)
  return calls
}

describe("painters", () => {
  test.each(states)("%s paints without non-finite numbers", (_name, state) => {
    const calls = paintAll(state)
    expect(calls.length).toBeGreaterThan(100)
    expect(calls.filter((c) => c.includes("!"))).toEqual([])
  })

  test("equal state paints equal calls", () => {
    expect(paintAll(DEFAULT_STATE)).toEqual(paintAll({ ...DEFAULT_STATE }))
  })

  test("empty texts draw no text", () => {
    const calls = paintAll({ ...DEFAULT_STATE, flavour: "solid", text: "", lidText: "", bottomText: "" })
    expect(calls.filter((c) => c.startsWith("fillText("))).toEqual([])
  })

  test("the bottom stamp is drawn only with a text", () => {
    resetFakeSerial()
    const withText: string[] = []
    paintBottom(canvas(BOTTOM_SIZE, BOTTOM_SIZE, withText), DEFAULT_STATE)
    const without: string[] = []
    paintBottom(canvas(BOTTOM_SIZE, BOTTOM_SIZE, without), { ...DEFAULT_STATE, bottomText: "" })
    expect(withText.some((c) => c.startsWith("rotate("))).toBe(true)
    expect(without.some((c) => c.startsWith("rotate("))).toBe(false)
  })

  test("each lid stamps its own colour", () => {
    const stamps = LID_IDS.map((lid) => {
      const calls = paintAll({ ...DEFAULT_STATE, lid })
      return calls.findLast((c) => c.startsWith("fillStyle="))
    })
    expect(new Set(stamps).size).toBe(LID_IDS.length)
  })

  test("grain fills its whole tile and sizes the canvas", () => {
    const calls: string[] = []
    const grain = canvas(1, 1, calls)
    paintGrain(grain)
    expect([grain.width, grain.height]).toEqual([GRAIN_SIZE.width, GRAIN_SIZE.height])
    expect(calls.at(-1)).toBe(`fillRect(0,0,${GRAIN_SIZE.width},${GRAIN_SIZE.height})`)
  })

  test.each([["solid"], ...FLAVOURS.map((f) => [f.id])] as [FlavourChoice][])("thumb %s", (choice) => {
    const calls: string[] = []
    paintFlavourThumb(canvas(160, 120, calls), choice, "#2F7BE5", canvas(640, 480, calls))
    expect(calls.at(-1)).toBe("drawImage(object,200,60,240,180,0,0,160,120)")
  })
})

const patternRuns = () => dom.calls.filter((c) => c === "clearRect(0,0,4096,3072)").length
const bound = (halfDiag: number) => Math.max(0.6, halfDiag)

describe("print cache", () => {
  test("repaints the pattern only when the flavour or width changes", () => {
    dom.calls.length = 0
    const calls: string[] = []
    const cache = createPatternCache()
    const print = canvas(PRINT_SIZE.width, PRINT_SIZE.height, calls)
    paintPrint(print, DEFAULT_STATE, 4.8, cache)
    expect(patternRuns()).toBe(1)
    expect(cache.id).toBe("ember")
    paintPrint(print, { ...DEFAULT_STATE, text: "OTHER", lidText: "X", icon: "bolt" }, 4.2, cache)
    expect(patternRuns()).toBe(1)
    paintPrint(print, { ...DEFAULT_STATE, flavour: "solid" }, 4.8, cache)
    expect(patternRuns()).toBe(1)
    paintPrint(print, DEFAULT_STATE, 4.8, cache)
    expect(patternRuns()).toBe(1)
    paintPrint(print, chooseFlavour(DEFAULT_STATE, "tidal"), 4.8, cache)
    expect(patternRuns()).toBe(2)
    expect(cache.id).toBe("tidal")
    paintPrint(canvas(2048, 1536, calls), chooseFlavour(DEFAULT_STATE, "tidal"), 4.8, cache)
    expect(dom.calls).toContain("clearRect(0,0,2048,1536)")
    expect(cache.canvas.width).toBe(2048)
  })
})

describe("stampPlacement", () => {
  const texts = ["BEST BEFORE 12 2027", "A", "LOT 0042", "X".repeat(24), "日本 é 12", "ZZZ"]

  test("is deterministic", () => {
    for (const t of texts) expect(stampPlacement(t, 0.2)).toEqual(stampPlacement(t, 0.2))
  })

  test("varies with the text", () => {
    const placements = texts.map((t) => JSON.stringify(stampPlacement(t, 0.1)))
    expect(new Set(placements).size).toBe(texts.length)
  })

  test("keeps the stamp inside the dome", () => {
    for (let i = 0; i < 500; i++) {
      const text = `T${i} ${"Q".repeat(i % 24)}`
      for (const halfDiag of [0, 0.1, 0.25, 0.4, 0.59, 0.6, 0.9]) {
        const { radius, tilt, angle } = stampPlacement(text, halfDiag)
        expect(radius).toBeGreaterThanOrEqual(0)
        expect(radius + halfDiag).toBeLessThanOrEqual(bound(halfDiag) + 1e-12)
        expect(Math.abs(tilt)).toBeLessThanOrEqual((25 * Math.PI) / 180)
        expect(angle).toBeGreaterThanOrEqual(0)
        expect(angle).toBeLessThan(Math.PI * 2)
      }
    }
  })

  test("rows wrap at eleven characters, keep three rows and fourteen characters", () => {
    expect(stampRows("BEST BEFORE 12 2027")).toEqual(["BEST BEFORE", "12 2027"])
    expect(stampRows("X".repeat(24))).toEqual(["X".repeat(14)])
    expect(stampRows("A B C D E F G H I J K L M N O P Q R S T U V W X Y Z")).toHaveLength(3)
    expect(stampRows("日本語 é")).toEqual(["日本語 é"])
  })
})

describe("measured print constants", () => {
  test("LETTERING_BOX is the main text box of paintPrint on the print", () => {
    const k = PRINT_SIZE.width / (Math.PI * 2)
    const ky = PRINT_SIZE.height / PRINT_LENGTH / k
    const mid = (0.5 + PRINT_LENGTH) / 2
    expect(PRINT_SIZE).toEqual({ width: 4096, height: 3072 })
    expect<number>(LETTERING_BOX.width).toBe(Math.round(2.7 * k))
    expect<number>(LETTERING_BOX.height).toBe(Math.round(0.74 * k * ky))
    expect<number>(LETTERING_BOX.centerX).toBe(PRINT_SIZE.width / 2)
    expect<number>(LETTERING_BOX.centerY).toBe(Math.round((mid - 0.15) * k * ky))
  })
})
