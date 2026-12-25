import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { appInks, appPaints, cardPaint, type AppInk } from "./app-paint"
import { contrast } from "./contrast"

const css = readFileSync(join(import.meta.dir, "theme.css"), "utf8")
const steps = ["00", "33", "66", "99", "cc", "ff"]
const cube = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)))
const hex = /^#[0-9a-f]{6}$/

describe("app paints", () => {
  test("are the app colours of the theme", () => {
    const named = Object.fromEntries(
      [...css.matchAll(/--color-app-([a-z-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1] ?? "", m[2] ?? ""]),
    )
    const { ink, "ink-dark": inkDark, ...colors } = named
    expect(colors).toEqual(appPaints)
    expect({ light: ink ?? "", dark: inkDark ?? "" }).toEqual(appInks)
  })
})

describe("cardPaint", () => {
  test("a named app colour reads as it is", () => {
    const dark = new Set(["amber", "yellow"])
    for (const [name, color] of Object.entries(appPaints))
      expect(contrast(color, appInks[dark.has(name) ? "dark" : "light"])).toBeGreaterThanOrEqual(4.5)
  })

  test.each(["light", "dark"] as AppInk[])("%s ink reads at 4.5:1 on the ground and the panel of any colour", (ink) => {
    const bad = [...cube, ...Object.values(appPaints)].filter((color) => {
      const { ground, panel } = cardPaint(color, ink)
      return (
        !hex.test(ground) ||
        !hex.test(panel) ||
        contrast(ground, appInks[ink]) < 4.5 ||
        contrast(panel, appInks[ink]) < 4.5
      )
    })
    expect(bad).toEqual([])
  })

  test("the panel never equals the ground", () => {
    for (const color of cube) {
      for (const ink of ["light", "dark"] as const) {
        const { ground, panel } = cardPaint(color, ink)
        if (ground !== "#ffffff") expect(panel).not.toBe(ground)
      }
    }
  })

  test("a colour that already reads stays as it is", () => {
    expect(cardPaint("#17324D", "light").ground).toBe("#17324d")
    expect(cardPaint("#FFC93C", "dark").ground).toBe("#ffc93c")
  })
})
