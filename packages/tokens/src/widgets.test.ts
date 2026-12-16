import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { contrast } from "./contrast"
import { mix } from "./widget-color"
import {
  dimArt,
  widgetArtColors,
  widgetGlass,
  widgetPaletteCss,
  widgetPaletteFrom,
  widgetPaletteNames,
  widgetPalettes,
  type WidgetInks,
  type WidgetPalette,
} from "./widgets"

const MIN = 4.5

function pairs(palette: WidgetPalette): [string, string, string][] {
  const out: [string, string, string][] = []
  for (const name of ["light", "dark"] as const) {
    const s = palette[name]
    const on = (inks: WidgetInks, ground: string, where: string): [string, string, string][] => [
      [`${name} ink on ${where}`, inks.ink, ground],
      [`${name} soft on ${where}`, inks.soft, ground],
      [`${name} say on ${where}`, inks.say, ground],
      [`${name} on on pill`, inks.on, inks.pill],
      [`${name} ink on mid`, inks.ink, inks.mid],
    ]
    const weather = (["ink", "soft", "say"] as const).flatMap((role): [string, string, string][] => [
      [`${name} ${role} on cloud`, s[role], s.cloud],
      [`${name} ${role} on haze`, s[role], s.haze],
    ])
    out.push(...on(s, s.base, "base"), ...on(s.onPanel, s.panel, "panel"), ...weather)
  }
  return out
}

const low = (palette: WidgetPalette) =>
  pairs(palette)
    .filter(([, a, b]) => contrast(a, b) < MIN)
    .map(([what, a, b]) => `${what}: ${contrast(a, b).toFixed(2)}`)

test("24 palettes, 16 light with a dark pair and 8 dark in both themes", () => {
  expect(widgetPaletteNames.length).toBe(24)
  const same = widgetPaletteNames.filter((n) => widgetPalettes[n].light.base === widgetPalettes[n].dark.base)
  expect(same.toSorted()).toEqual(["berry", "black", "blue", "green", "night", "plum", "rust", "teal"])
})

describe("contrast", () => {
  test.each(widgetPaletteNames)("%s reads in both themes", (name) => {
    expect(low(widgetPalettes[name])).toEqual([])
  })

  test("any colour of the owner reads in both themes", () => {
    const bad: string[] = []
    const steps = [0, 32, 64, 96, 112, 128, 144, 176, 208, 255]
    for (const r of steps)
      for (const g of steps)
        for (const b of steps) {
          const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`
          const palette = widgetPaletteFrom(hex)
          if (!palette) throw new Error(hex)
          const wrong = low(palette)
          if (wrong.length > 0) bad.push(`${hex} ${wrong.join(", ")}`)
        }
    expect(bad).toEqual([])
  })

  test("glass reads over the brightest and the darkest part of any photo", () => {
    const greys = [0, 20, 60, 100, 140, 180, 220, 255].map((v) => `#${v.toString(16).padStart(2, "0").repeat(3)}`)
    for (const light of greys)
      for (const dark of greys)
        for (const average of [light, dark, "#b03010", "#1050c0", "#20a040"]) {
          const g = widgetGlass({ light, dark, average })
          if (contrast(light, "#000000") < contrast(dark, "#000000")) continue
          expect(contrast(g.ink, g.mid)).toBeGreaterThanOrEqual(MIN)
          for (const part of [light, dark])
            for (const ink of [g.ink, g.soft]) {
              expect(contrast(ink, mix(part, g.tint, g.alpha))).toBeGreaterThanOrEqual(MIN)
            }
        }
  })

  test("the sticker's text reads", () => {
    const c = widgetArtColors
    for (const f of [(x: string) => x, dimArt])
      for (const ink of [c["sticker-ink"], c["sticker-soft"], c.stamp])
        expect(contrast(f(ink), f(c.sticker))).toBeGreaterThanOrEqual(MIN)
  })
})

test("only six hex digits make a palette", () => {
  for (const bad of ["", "red", "#fff", "#12345g", "#1234567", "url(x)", "#123456;}"])
    expect(widgetPaletteFrom(bad)).toBeUndefined()
  expect(widgetPaletteFrom("#AbCdEf")).toBeDefined()
})

test("widgets.css is the palettes; write it with bun packages/tokens/src/widgets.write.ts", () => {
  expect(readFileSync(join(import.meta.dir, "widgets.css"), "utf8")).toBe(widgetPaletteCss())
})
