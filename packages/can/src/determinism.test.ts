import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { DEFAULT_STATE, FLAVOURS, ICON_IDS, LID_IDS, clampState, type CanState } from "./catalog"
import { createFakeCanvas, installFakeDom } from "./fake-canvas.test-helper"
import { drawFlatIcon } from "./flat-icon"
import { PATTERNS } from "./patterns"
import { seeded } from "./random"
import { createPatternCache, paintBottom, paintFlavourThumb, paintGrain, paintLid, paintPrint } from "./textures"
import { paintLidWear, paintPrintWear, wearPlan } from "./wear"

const canvas = (w: number, h: number) => createFakeCanvas(w, h) as unknown as HTMLCanvasElement
const original = Math.random
let dom: ReturnType<typeof installFakeDom>

beforeAll(() => {
  dom = installFakeDom()
  Math.random = () => {
    throw new Error("Math.random called")
  }
})

afterAll(() => {
  Math.random = original
  dom.restore()
})

const HOSTILE = [
  "‮⁦evil⁩",
  "\u0000\u0007\u001b[31m",
  "<img src=x onerror=alert(1)>",
  "W".repeat(10_000),
  "🥤".repeat(400),
  "",
]

describe("no Math.random anywhere in the drawing", () => {
  test("every pattern", () => {
    for (const f of FLAVOURS)
      PATTERNS[f.id](canvas(256, 192).getContext("2d")!, 256, 192, 256 / (Math.PI * 2), f.pal, seeded(f.id))
  })

  test("every painter, every flavour, lid and icon", () => {
    const states: CanState[] = [DEFAULT_STATE]
    for (const f of FLAVOURS) states.push({ ...DEFAULT_STATE, flavour: f.id })
    for (const lid of LID_IDS) states.push({ ...DEFAULT_STATE, lid, flavour: "solid" })
    for (const state of states) {
      const cache = createPatternCache()
      paintPrint(canvas(512, 384), state, 4.8, cache)
      paintBottom(canvas(256, 256), state)
      paintLid(canvas(256, 256), canvas(256, 256), state)
      paintFlavourThumb(canvas(160, 120), state.flavour, state.color, canvas(640, 480))
      for (const icon of ICON_IDS) drawFlatIcon(canvas(64, 64), 64, { ...state, icon })
    }
    paintGrain(canvas(1, 1))
    const plan = wearPlan(4217)
    paintPrintWear(canvas(512, 384).getContext("2d")!, 512, 384, plan, "#d9dde2")
    paintLidWear(canvas(256, 256).getContext("2d")!, 256, plan)
  })
})

describe("hostile text", () => {
  test("is capped and never breaks the painters", () => {
    for (const text of HOSTILE) {
      const state = clampState({ ...DEFAULT_STATE, text, lidText: text, bottomText: text })
      expect(Array.from(state.text).length).toBeLessThanOrEqual(24)
      expect(Array.from(state.lidText).length).toBeLessThanOrEqual(32)
      expect(Array.from(state.bottomText).length).toBeLessThanOrEqual(24)
      expect(() => {
        paintPrint(canvas(512, 384), state, 4.8, createPatternCache())
        paintBottom(canvas(256, 256), state)
        paintLid(canvas(256, 256), canvas(256, 256), state)
        drawFlatIcon(canvas(64, 64), 64, state)
      }).not.toThrow()
    }
  })

  test("clamps a broken serial", () => {
    expect(clampState({ ...DEFAULT_STATE, serial: Number.NaN }).serial).toBe(1)
    expect(clampState({ ...DEFAULT_STATE, serial: -5 }).serial).toBe(1)
    expect(clampState({ ...DEFAULT_STATE, serial: 1e12 }).serial).toBe(99999)
  })
})
