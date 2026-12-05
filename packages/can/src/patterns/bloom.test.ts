import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { FLAVOURS } from "../catalog"
import { createFakeCanvas, installFakeDom, resetFakeSerial } from "../fake-canvas.test-helper"
import { seeded } from "../random"
import { arcade } from "./arcade"
import { bloom } from "./bloom"
import { citrus } from "./citrus"
import type { Pattern } from "./types"

const W = 1024
const H = 768

const cases: [string, Pattern][] = [
  ["bloom", bloom],
  ["citrus", citrus],
  ["arcade", arcade],
]

const paint = (id: string, pattern: Pattern): string[] => {
  const pal = FLAVOURS.find((f) => f.id === id)?.pal
  if (!pal) throw new Error(`no flavour ${id}`)
  const calls: string[] = []
  const dom = installFakeDom(calls)
  try {
    resetFakeSerial()
    const ctx = createFakeCanvas(W, H, calls).getContext("2d")
    pattern(ctx, W, H, W / (Math.PI * 2), pal, seeded(id))
  } finally {
    dom.restore()
  }
  return calls
}

const covered = (calls: string[]): number => {
  const bands = calls
    .map((c) => /^fillRect\((.+)\)$/.exec(c)?.[1]?.split(",").map(Number))
    .filter((r): r is number[] => r?.length === 4)
    .flatMap(([x = 0, y = 0, w = 0, h = 0]) => (x <= 0 && x + w >= W ? [[y, y + h] as const] : []))
    .toSorted((a, b) => a[0] - b[0])
  let reach = 0
  for (const [top, bottom] of bands) if (top <= reach) reach = Math.max(reach, bottom)
  return reach
}

describe.each(cases)("%s pattern", (id, pattern) => {
  afterEach(() => {
    spyOn(Math, "random").mockRestore()
  })

  test("paints at 1024x768 without throwing", () => {
    expect(() => paint(id, pattern)).not.toThrow()
  })

  test("covers the canvas", () => {
    expect(covered(paint(id, pattern))).toBeGreaterThanOrEqual(H)
  })

  test("is deterministic", () => {
    expect(paint(id, pattern)).toEqual(paint(id, pattern))
  })

  test("never calls Math.random", () => {
    spyOn(Math, "random").mockImplementation(() => {
      throw new Error("Math.random called")
    })
    expect(() => paint(id, pattern)).not.toThrow()
  })
})
