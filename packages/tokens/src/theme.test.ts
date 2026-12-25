import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const theme = readFileSync(join(import.meta.dir, "theme.css"), "utf8")
const base = readFileSync(join(import.meta.dir, "base.css"), "utf8")

function rem(name: string): number {
  const value = new RegExp(`--${name}:\\s*([\\d.]+)rem;`).exec(theme)?.[1]
  return value === undefined ? Number.NaN : Number(value) * 16
}

describe("radius scale", () => {
  const steps = ["2xs", "xs", "sm", "sm-plus", "md", "md-plus", "lg", "lg-plus", "xl", "2xl", "3xl", "widget", "4xl"]

  test("ascends without gaps or repeats", () => {
    const px = steps.map((step) => rem(`radius-${step}`))
    expect(px.every(Number.isFinite)).toBe(true)
    expect(px.toSorted((a, b) => a - b)).toEqual(px)
    expect(new Set(px).size).toBe(px.length)
  })

  test.each([
    ["2xs", 2],
    ["sm-plus", 6],
    ["md-plus", 8],
    ["lg-plus", 10],
  ])("rounded-%s is %ipx", (step, px) => {
    expect(rem(`radius-${step}`)).toBe(px)
  })
})

describe("type scale", () => {
  const steps = ["2xs", "label", "xs", "body", "sm", "base", "title", "md"]

  test("ascends and every step has a line height", () => {
    const px = steps.map((step) => rem(`text-${step}`))
    expect(px.every(Number.isFinite)).toBe(true)
    expect(px.toSorted((a, b) => a - b)).toEqual(px)
    for (const step of steps) expect(rem(`text-${step}--line-height`)).toBeGreaterThan(rem(`text-${step}`))
  })

  test.each([
    ["label", 11.5],
    ["body", 12.5],
    ["sm", 13],
    ["title", 15],
    ["md", 16],
  ])("text-%s is %spx", (step, px) => {
    expect(rem(`text-${step}`)).toBe(px)
  })

  test("the body is 13px so portals match the app", () => {
    expect(base).toMatch(/body\s*\{[^}]*\btext-sm\b/)
  })
})

describe("focus and glass", () => {
  test("the focus ring sits 1px off the element", () => {
    expect(base).toMatch(/:focus-visible\s*\{[^}]*outline-offset-1\b/)
  })

  test("glass blurs 28px", () => {
    expect(theme).toContain("--blur-glass: 28px;")
  })
})

describe("live pulse", () => {
  test("runs 1.6s ease-in-out forever", () => {
    expect(theme).toContain("--animate-live-pulse: live-pulse 1.6s ease-in-out infinite;")
  })

  test("dims to .35 at half time and stays still under reduced motion", () => {
    const frames = /@keyframes live-pulse\s*\{\s*50%\s*\{([^}]*)\}/.exec(theme)?.[1] ?? ""
    expect(frames).toContain("opacity: calc(1 - 0.65 * var(--motion-k, 1));")
    expect(base).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{\s*--motion-k: 0;/)
  })
})

describe("cursors", () => {
  const rules = [...base.matchAll(/([^{}]+)\{\s*cursor:\s*([\w-]+);\s*\}/g)].map((m) => ({
    selector: m[1] ?? "",
    cursor: m[2] ?? "",
  }))
  const pointer = rules.find((rule) => rule.cursor === "pointer")?.selector ?? ""

  test.each([
    "a[href]",
    "button",
    "select",
    "summary",
    '[type="checkbox"]',
    '[type="radio"]',
    '[role="tab"]',
    '[role="option"]',
    '[role="menuitem"]',
    '[role="switch"]',
    "label:has(",
  ])("the pointer covers %s", (selector) => {
    expect(pointer).toContain(selector)
  })

  test("text inputs, then disabled controls, override the pointer", () => {
    const order = rules.map((rule) => rule.cursor)
    expect(order.indexOf("pointer")).toBeLessThan(order.indexOf("text"))
    expect(order.at(-1)).toBe("not-allowed")
  })
})

describe("accessibility preferences", () => {
  test("large density makes the body 16px and targets 44px", () => {
    expect(base).toMatch(/:root\[data-density="large"\]\s*\{\s*font-size: 123\.077%;/)
    expect(13 * 1.23077).toBeCloseTo(16, 2)
    expect(base).toMatch(/min-block-size: 44px !important;/)
    expect(base).toMatch(/\[data-density="large"\] :where\(\[data-slot="splitter"\]\)::before \{\s*inset-inline: -12px/)
    expect(base).toMatch(
      /\[data-slot="splitter"\]\[aria-orientation="horizontal"\]\)::before \{\s*inset-inline: 0 !important;\s*inset-block: -12px/,
    )
    expect(theme).toContain('@custom-variant large (&:where([data-density="large"], [data-density="large"] *));')
  })

  test("glass turns opaque when transparency is reduced", () => {
    expect(base).toMatch(/@media \(prefers-reduced-transparency: reduce\)/)
    expect(base).toMatch(/\[data-transparency="reduce"\] :where\(\.backdrop-blur-glass, \.bg-glass\)/)
  })

  test("forced colours keep focus, borders and selection visible", () => {
    const block = base.slice(base.indexOf("@media (forced-colors: active)"))
    expect(block).toMatch(/:focus-visible,[^{]*\{\s*outline: 2px solid Highlight !important;/)
    expect(block).toContain("background-color: Highlight !important;")
    expect(block).toContain('[aria-current="page"]')
    expect(block).toContain('[data-slot="switch-thumb"]')
    expect(block).toContain("border: 1px solid ButtonText;")
  })

  test("forced colours never paint the screen reader overlay over the phone's picture", () => {
    const block = base.slice(base.indexOf("@media (forced-colors: active)"))
    expect(block).toMatch(
      /\[data-slot="device-a11y-mirror"\]\[data-layout="overlay"\] \* \{\s*background-color: transparent !important;\s*color: transparent !important;/,
    )
  })

  test("controls have a colour token", () => {
    expect(theme).toContain("--color-control: var(--control);")
  })
})
