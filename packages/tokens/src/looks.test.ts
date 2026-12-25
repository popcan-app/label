import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { contrast, mixOklab } from "./contrast"
import { appearanceAttributes, applyAppearance, densities, looks } from "./looks"

const css = readFileSync(join(import.meta.dir, "tokens.css"), "utf8")

function palette(id: string): Record<string, string> {
  const block = new RegExp(`\\[data-look="${id}"\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ""
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], (m[2] ?? "").trim()]))
}

const pairs: [string, string][] = [
  ["foreground", "background"],
  ["foreground", "surface"],
  ["foreground", "surface-2"],
  ["foreground", "primary-soft"],
  ["muted-foreground", "background"],
  ["muted-foreground", "surface"],
  ["muted-foreground", "surface-2"],
  ["primary-foreground", "primary"],
  ["primary", "surface"],
  ["brand-foreground", "brand"],
  ["agent-foreground", "agent"],
  ["agent", "surface"],
  ["agent", "agent-soft"],
  ["ok", "surface"],
  ["warn", "surface"],
  ["warn", "background"],
  ["danger", "background"],
  ["danger", "surface"],
  ["danger-foreground", "danger"],
  ["stage-foreground", "stage"],
]

function derived(p: Record<string, string>): Record<string, string> {
  const v = (name: string) => p[name] ?? "#000000"
  return {
    ...p,
    "ok-soft": mixOklab(v("surface"), v("ok"), 0.14),
    "warn-soft": mixOklab(v("surface"), v("warn"), 0.14),
    "danger-soft": mixOklab(v("surface"), v("danger"), 0.12),
    "agent-link": mixOklab(v("foreground"), v("agent"), 0.8),
    sidebar: mixOklab(v("background"), v("brand"), 0.08),
    field: mixOklab(v("surface"), v("foreground"), 0.06),
    paper: "#ffffff",
  }
}

const derivedPairs: [string, string][] = [
  ["ok", "ok-soft"],
  ["warn", "warn-soft"],
  ["danger", "danger-soft"],
  ["agent-link", "surface"],
  ["agent-link", "background"],
  ["foreground", "sidebar"],
  ["muted-foreground", "sidebar"],
  ["muted-foreground", "field"],
]

const nonText: [string, string][] = [
  ["control", "background"],
  ["control", "surface"],
  ["control", "surface-2"],
  ["paper", "control"],
  ["primary", "background"],
  ["danger", "background"],
]

const required = [...new Set(pairs.flat()), "border", "control", "shadow-tint", "highlight"]

describe.each(looks.map((look) => [look.id, look] as const))("look %s", (id, look) => {
  const p = palette(id)

  test("defines every token", () => {
    expect(required.filter((name) => !(name in p))).toEqual([])
  })

  test("declares its colour scheme", () => {
    expect(css).toMatch(new RegExp(`\\[data-look="${id}"\\]\\s*\\{\\s*color-scheme: ${look.scheme};`))
  })

  test.each(pairs)("%s on %s reaches 4.5:1", (fg, bg) => {
    expect(contrast(p[fg] ?? "#000", p[bg] ?? "#000")).toBeGreaterThanOrEqual(4.5)
  })

  const d = derived(p)

  test.each(derivedPairs)("%s on %s reaches 4.5:1", (fg, bg) => {
    expect(contrast(d[fg] ?? "#000", d[bg] ?? "#000")).toBeGreaterThanOrEqual(4.5)
  })

  test.each(nonText)("%s against %s reaches 3:1", (fg, bg) => {
    expect(contrast(d[fg] ?? "#000", d[bg] ?? "#000")).toBeGreaterThanOrEqual(3)
  })

  test("more contrast lifts muted text to 7:1 and controls to 4.5:1", () => {
    const fg = d.foreground ?? "#000"
    const bg = d.background ?? "#fff"
    expect(contrast(mixOklab(bg, fg, 0.82), bg)).toBeGreaterThanOrEqual(7)
    expect(contrast(mixOklab(bg, fg, 0.72), bg)).toBeGreaterThanOrEqual(4.5)
  })
})

test("the high-contrast look reaches 7:1 for text and 4.5:1 for controls", () => {
  const p = palette("contrast")
  for (const [fg, bg] of pairs) expect(contrast(p[fg] ?? "#000", p[bg] ?? "#000")).toBeGreaterThanOrEqual(7)
  for (const ground of ["background", "surface", "surface-2"]) {
    expect(contrast(p.control ?? "#000", p[ground] ?? "#000")).toBeGreaterThanOrEqual(4.5)
  }
})

test("mixOklab keeps the ends and lands between them", () => {
  expect(mixOklab("#ff0000", "#0000ff", 0)).toBe("#ff0000")
  expect(mixOklab("#ff0000", "#0000ff", 1)).toBe("#0000ff")
  expect(mixOklab("#000000", "#ffffff", 0.5)).toBe("#636363")
})

describe("appearance", () => {
  test("the defaults set no attribute", () => {
    expect(appearanceAttributes({})).toEqual({
      "data-density": undefined,
      "data-contrast": undefined,
      "data-transparency": undefined,
    })
  })

  test("choices become data attributes and defaults remove them", () => {
    const attributes = new Map<string, string>()
    const element = {
      setAttribute: (name: string, value: string) => attributes.set(name, value),
      removeAttribute: (name: string) => attributes.delete(name),
    } as unknown as HTMLElement
    applyAppearance(element, { density: "large", contrast: "more", transparency: "reduce" })
    expect(Object.fromEntries(attributes)).toEqual({
      "data-density": "large",
      "data-contrast": "more",
      "data-transparency": "reduce",
    })
    applyAppearance(element, { density: "comfortable" })
    expect(attributes.size).toBe(0)
  })

  test("there are three densities", () => {
    expect(densities).toEqual(["compact", "comfortable", "large"])
  })
})
