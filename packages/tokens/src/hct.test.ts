import { describe, expect, test } from "bun:test"
import { contrast } from "./contrast"
import {
  hctFromHex,
  hexFromHct,
  m3MinContrast,
  m3Pairs,
  m3Roles,
  m3SchemesFrom,
  widgetPaletteM3,
  type M3Schemes,
} from "./hct"
import { widgetPaletteNames } from "./widgets"

const low = (schemes: M3Schemes) =>
  (["light", "dark"] as const).flatMap((name) =>
    m3Pairs
      .filter(([text, ground]) => contrast(schemes[name][text], schemes[name][ground]) < m3MinContrast)
      .map(([text, ground]) => `${name} ${text} on ${ground}`),
  )

describe("HCT", () => {
  test.each([
    ["#0000ff", 282.788, 87.23, 32.302],
    ["#ff0000", 27.408, 113.357, 53.237],
    ["#00ff00", 142.139, 108.41, 87.737],
    ["#ffffff", 209.492, 2.869, 100],
  ])("%s matches Material Color Utilities", (hex, hue, chroma, tone) => {
    const hct = hctFromHex(hex)
    if (!hct) throw new Error(hex)
    expect(hct.hue).toBeCloseTo(hue, 1)
    expect(hct.chroma).toBeCloseTo(chroma, 1)
    expect(hct.tone).toBeCloseTo(tone, 1)
  })

  test("a colour solved for a tone has that tone and keeps its hue", () => {
    for (const hue of [0, 45, 90, 135, 180, 225, 270, 315])
      for (const tone of [10, 30, 50, 70, 90]) {
        const hct = hctFromHex(hexFromHct(hue, 36, tone))
        if (!hct) throw new Error("unreadable")
        expect(Math.abs(hct.tone - tone)).toBeLessThan(1)
        if (hct.chroma > 8) expect(Math.min(Math.abs(hct.hue - hue), 360 - Math.abs(hct.hue - hue))).toBeLessThan(6)
      }
  })

  test("bad input is refused or made safe", () => {
    for (const bad of ["", "red", "#fff", "#12345g", "#1234567"]) expect(hctFromHex(bad)).toBeUndefined()
    expect(m3SchemesFrom("url(x)")).toBeUndefined()
    expect(hexFromHct(Number.NaN, 10, 50)).toMatch(/^#[0-9a-f]{6}$/)
    expect(hexFromHct(400, 1e9, -5)).toMatch(/^#[0-9a-f]{6}$/)
  })
})

describe("Material 3 roles", () => {
  test.each(widgetPaletteNames)("%s gives light and dark pairs that read at 4.5:1", (name) => {
    const schemes = widgetPaletteM3(name)
    for (const scheme of [schemes.light, schemes.dark])
      for (const role of m3Roles) expect(scheme[role]).toMatch(/^#[0-9a-f]{6}$/)
    expect(low(schemes)).toEqual([])
  })

  test("a role is never moved as text after it served as a ground", () => {
    const grounds = new Set<string>()
    const late: string[] = []
    for (const [text, ground] of m3Pairs) {
      if (grounds.has(text)) late.push(text)
      grounds.add(ground)
    }
    expect(late).toEqual([])
  })

  test("any brand colour gives pairs that read at 4.5:1", () => {
    const steps = [0, 48, 96, 144, 192, 255]
    const bad: string[] = []
    for (const r of steps)
      for (const g of steps)
        for (const b of steps) {
          const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`
          const schemes = m3SchemesFrom(hex)
          if (!schemes) throw new Error(hex)
          for (const wrong of low(schemes)) bad.push(`${hex} ${wrong}`)
        }
    expect(bad).toEqual([])
  })

  test("the primary keeps the brand's hue", () => {
    const seed = hctFromHex("#1c5a40")
    const primary = hctFromHex(widgetPaletteM3("green").light.primary)
    if (!seed || !primary) throw new Error("unreadable")
    expect(Math.abs(seed.hue - primary.hue)).toBeLessThan(6)
  })
})
