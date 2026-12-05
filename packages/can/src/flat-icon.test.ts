import { describe, expect, test } from "bun:test"
import { ICON_IDS, LID_IDS } from "./catalog"
import type { IconFinish, IconGround, TabFinish } from "./catalog"
import { createFakeCanvas, installFakeDom, resetFakeSerial } from "./fake-canvas.test-helper"
import { drawFlatIcon } from "./flat-icon"
import type { FlatIconOptions } from "./flat-icon"

const GROUNDS: IconGround[] = ["light", "dark", "color"]
const FINISHES: IconFinish[] = ["gloss", "matte"]
const TABS: TabFinish[] = ["color", "metal"]

function render(size: number, opts: Partial<FlatIconOptions>) {
  resetFakeSerial()
  const calls: string[] = []
  const dom = installFakeDom(calls)
  const canvas = createFakeCanvas(300, 150, calls)
  try {
    drawFlatIcon(canvas as unknown as HTMLCanvasElement, size, opts)
  } finally {
    dom.restore()
  }
  return { calls, width: canvas.width, height: canvas.height }
}

describe("drawFlatIcon", () => {
  test("draws every icon, lid, ground, finish and tab at 24, 64 and 440", () => {
    for (const size of [24, 64, 440])
      for (const icon of ICON_IDS)
        for (const lid of LID_IDS)
          for (const ground of GROUNDS) {
            const finish = FINISHES[(ICON_IDS.indexOf(icon) + LID_IDS.indexOf(lid)) % FINISHES.length] ?? "gloss"
            const tab = TABS[GROUNDS.indexOf(ground) % TABS.length] ?? "color"
            const out = render(size, { icon, lid, ground, finish, tab })
            expect(out.width).toBe(size)
            expect(out.calls.length).toBeGreaterThan(1000)
          }
  })

  test("covers every finish and tab with every lid", () => {
    for (const finish of FINISHES)
      for (const tab of TABS)
        for (const lid of LID_IDS) expect(render(64, { finish, tab, lid }).calls.length).toBeGreaterThan(1000)
  })

  test("sets the canvas to the rounded, clamped device size", () => {
    const cases: [number, number, number][] = [
      [440, 1, 440],
      [64, 2, 128],
      [24, 1.5, 36],
      [33, 1.25, 41],
      [4, 1, 16],
      [5000, 1, 1024],
      [2000, 2, 2048],
      [Number.NaN, 1, 440],
      [0, 1, 440],
      [100, 0, 100],
    ]
    for (const [size, dpr, expected] of cases) {
      const out = render(size, { dpr })
      expect(out.width).toBe(expected)
      expect(out.height).toBe(expected)
    }
  })

  test("is deterministic", () => {
    const opts: Partial<FlatIconOptions> = {
      icon: "heart",
      lid: "gold",
      ground: "color",
      text: "Fizz",
      lidText: "Open",
    }
    expect(render(64, opts).calls).toEqual(render(64, opts).calls)
  })

  test("survives empty, hostile and oversized text and unknown values", () => {
    const bidi = String.fromCodePoint(0x202e) + "evil" + String.fromCodePoint(0x202c)
    const control = String.fromCodePoint(0, 7, 27) + "[31m"
    const hostile = ["", "   ", bidi, control, "<img src=x onerror=alert(1)>", "W".repeat(10_000), "😀".repeat(50)]
    for (const text of hostile) {
      expect(render(64, { text, lidText: text }).calls.length).toBeGreaterThan(0)
    }
    const loose = { color: "not a colour", icon: "nope", lid: "nope", ground: "nope", finish: "nope", tab: "nope" }
    expect(render(64, loose as unknown as Partial<FlatIconOptions>).width).toBe(64)
  })

  test("falls back to the default colour for an invalid one", () => {
    expect(render(64, { color: "zzz" }).calls).toEqual(render(64, { color: "#E8442E" }).calls)
    expect(render(64, { color: "#e8442e" }).calls).toEqual(render(64, {}).calls)
  })
})
