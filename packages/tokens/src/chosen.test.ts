import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { contrast } from "./contrast"
import { looks } from "./looks"

const read = (file: string) => readFileSync(join(import.meta.dir, file), "utf8")
const css = read("tokens.css")
const theme = read("theme.css")

function color(look: string, name: string): string {
  const block = new RegExp(`\\[data-look="${look}"\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ""
  return new RegExp(`--${name}:\\s*(#\\w+);`).exec(block)?.[1] ?? ""
}

const parts = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))

function over(top: string, share: number, bottom: string): string {
  const below = parts(bottom)
  const mixed = parts(top).map((c, i) => Math.round(c * share + (below[i] ?? 0) * (1 - share)))
  return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`
}

const share = (source: string, name: string) =>
  Number(
    new RegExp(`--${name}: color-mix\\(in oklab, var\\(--foreground\\) (\\d+)%, transparent\\);`).exec(source)?.[1],
  ) / 100

const hover = share(theme, "color-hover")
const indicator = share(css, "indicator")
const grounds = ["background", "surface"] as const
const dark = looks.filter(({ scheme }) => scheme === "dark").map(({ id }) => id)

describe.each(looks.map(({ id }) => id))("rings and tracks in %s", (look) => {
  test.each(grounds)("the ring of a radio reaches 3:1 on the %s", (ground) => {
    expect(contrast(color(look, "control"), color(look, ground))).toBeGreaterThanOrEqual(3)
  })
})

describe.each(dark)("the chosen part in %s", (look) => {
  test.each(grounds)("stands out from its track on the %s and keeps its text readable", (ground) => {
    const track = over(color(look, "foreground"), hover, color(look, ground))
    const chosen = over(color(look, "foreground"), indicator, track)
    expect(contrast(chosen, track)).toBeGreaterThan(1.75)
    expect(contrast(color(look, "foreground"), chosen)).toBeGreaterThan(4.5)
    expect(contrast(color(look, "muted-foreground"), track)).toBeGreaterThan(4.5)
  })

  test.each(grounds)("a switch that is on and one that is off differ by 3:1 on the %s", (ground) => {
    const off = over(color(look, "foreground"), hover, color(look, ground))
    expect(contrast(color(look, "primary"), off)).toBeGreaterThanOrEqual(3)
    expect(contrast(color(look, "control"), off)).toBeGreaterThanOrEqual(3)
    expect(contrast(color(look, "muted-foreground"), off)).toBeGreaterThanOrEqual(3)
    expect(contrast(color(look, "primary-foreground"), color(look, "primary"))).toBeGreaterThanOrEqual(3)
  })
})

test("light looks keep the raised surface as the chosen part", () => {
  expect(css).toMatch(/\[data-scheme="light"\]\s*\{\s*--indicator: var\(--surface\);/)
  expect(theme).toContain("--color-indicator: var(--indicator);")
})

describe("targets on narrow screens", () => {
  const base = read("base.css")
  const start = base.indexOf("@media (width < 48rem)")
  const block = base.slice(start, base.indexOf("@media (prefers-reduced-transparency", start))

  test.each([
    ":is(a, button)[data-variant]",
    '[data-slot="input"]',
    '[data-slot="select-trigger"]',
    '[data-slot="settings-select"]',
    '[data-slot="source-list-item"]',
    '[data-slot="app-tab"]',
    '[role="menuitem"]',
    '[role="option"]',
  ])("%s is 44px high", (selector) => {
    expect(start).toBeGreaterThan(0)
    expect(block.slice(0, block.indexOf("min-block-size: 44px !important"))).toContain(selector)
  })

  test("a button inside a sentence keeps the height of its line", () => {
    expect(block).toContain('[data-slot="text-button"]:not(p *)')
  })

  test("small controls get the size through their press area", () => {
    expect(block).toMatch(/\[data-slot="switch"\][^{]*\)::before \{\s*inset: calc\(\(100% - 44px\) \/ 2\) !important;/)
  })
})
