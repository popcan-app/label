import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { contrast } from "./contrast"
import { looks } from "./looks"

const css = readFileSync(join(import.meta.dir, "tokens.css"), "utf8")
const theme = readFileSync(join(import.meta.dir, "theme.css"), "utf8")
const steps = [1, 2, 3, 4, 5] as const

function block(selector: RegExp): Record<string, string> {
  const body = selector.exec(css)?.[1] ?? ""
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], (m[2] ?? "").trim()]))
}

const charts = {
  light: block(/:root,\s*\[data-scheme="light"\]\s*\{([^}]*)\}/),
  dark: block(/\[data-scheme="dark"\]\s*\{([^}]*)\}/),
}

function look(id: string): Record<string, string> {
  return block(new RegExp(`\\[data-look="${id}"\\]\\s*\\{([^}]*)\\}`))
}

describe.each(["light", "dark"] as const)("%s chart colours", (scheme) => {
  const set = charts[scheme]

  test("define five distinct colours", () => {
    const values = steps.map((step) => set[`chart-${step}`])
    expect(values.every((value) => value !== undefined && /^#[0-9a-f]{6}$/.test(value))).toBe(true)
    expect(new Set(values).size).toBe(steps.length)
  })

  test.each(looks.filter((l) => l.scheme === scheme).map((l) => l.id))("reach 3:1 on the surfaces of %s", (id) => {
    const p = look(id)
    for (const step of steps) {
      for (const ground of ["surface", "surface-2"]) {
        expect(contrast(set[`chart-${step}`] ?? "#000", p[ground] ?? "#000")).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

test("every chart colour is a utility", () => {
  for (const step of steps) expect(theme).toContain(`--color-chart-${step}: var(--chart-${step});`)
})
