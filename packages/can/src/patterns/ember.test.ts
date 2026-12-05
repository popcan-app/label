import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { FLAVOURS } from "../catalog"
import { createFakeCanvas, installFakeDom, resetFakeSerial } from "../fake-canvas.test-helper"
import { seeded } from "../random"
import { ember } from "./ember"
import { staticPattern } from "./static"
import { tidal } from "./tidal"
import type { Pattern } from "./types"

const cases: [string, Pattern][] = [
  ["ember", ember],
  ["tidal", tidal],
  ["static", staticPattern],
]

const W = 1024
const H = 768

function paint(id: string, pattern: Pattern): string[] {
  const flavour = FLAVOURS.find((f) => f.id === id)
  if (!flavour) throw new Error(`missing flavour ${id}`)
  resetFakeSerial()
  const calls: string[] = []
  const dom = installFakeDom(calls)
  try {
    const ctx = createFakeCanvas(W, H, calls).getContext("2d")
    pattern(ctx, W, H, W / (Math.PI * 2), flavour.pal, seeded(id))
  } finally {
    dom.restore()
  }
  return calls
}

afterEach(() => {
  resetFakeSerial()
})

describe.each(cases)("%s pattern", (id, pattern) => {
  test("paints at 1024x768 and covers the canvas", () => {
    const calls = paint(id, pattern)
    expect(calls.length).toBeGreaterThan(100)
    expect(calls).toContain(`fillRect(0,0,${W},${H})`)
  })

  test("is deterministic", () => {
    expect(paint(id, pattern)).toEqual(paint(id, pattern))
  })

  test("never calls Math.random", () => {
    const spy = spyOn(Math, "random").mockImplementation(() => {
      throw new Error("Math.random called")
    })
    try {
      expect(() => paint(id, pattern)).not.toThrow()
      expect(spy).not.toHaveBeenCalled()
    } finally {
      spy.mockRestore()
    }
  })
})
