import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { FLAVOURS, type Palette } from "../catalog"
import { createFakeCanvas, installFakeDom, resetFakeSerial } from "../fake-canvas.test-helper"
import { seeded } from "../random"
import { frost } from "./frost"
import { jungle } from "./jungle"
import { sunset } from "./sunset"
import type { Pattern } from "./types"

const W = 1024
const H = 768

const paletteOf = (id: string): Palette => {
  const flavour = FLAVOURS.find((f) => f.id === id)
  if (!flavour) throw new Error(`missing flavour ${id}`)
  return flavour.pal
}

const paint = (pattern: Pattern, id: string): string[] => {
  resetFakeSerial()
  const calls: string[] = []
  const dom = installFakeDom(calls)
  try {
    const canvas = createFakeCanvas(W, H, calls)
    pattern(canvas.getContext("2d"), W, H, W / (Math.PI * 2), paletteOf(id), seeded(id))
  } finally {
    dom.restore()
  }
  return calls
}

const cases: [string, Pattern][] = [
  ["frost", frost],
  ["jungle", jungle],
  ["sunset", sunset],
]

describe.each(cases)("%s pattern", (id, pattern) => {
  afterEach(() => {
    resetFakeSerial()
  })

  test("paints at 1024x768 without throwing", () => {
    expect(() => paint(pattern, id)).not.toThrow()
  })

  test("covers the canvas", () => {
    const calls = paint(pattern, id)
    expect(calls.some((c) => c.startsWith("fillRect(") || c.startsWith("fill(") || c.startsWith("drawImage("))).toBe(
      true,
    )
  })

  test("is deterministic", () => {
    expect(paint(pattern, id)).toEqual(paint(pattern, id))
  })

  test("never calls Math.random", () => {
    const spy = spyOn(Math, "random").mockImplementation(() => {
      throw new Error("Math.random called")
    })
    try {
      expect(() => paint(pattern, id)).not.toThrow()
      expect(spy).not.toHaveBeenCalled()
    } finally {
      spy.mockRestore()
    }
  })
})
