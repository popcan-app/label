import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { contrast } from "./contrast"
import { looks } from "./looks"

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
  ["danger", "surface"],
  ["danger-foreground", "danger"],
  ["stage-foreground", "stage"],
]

const required = [...new Set(pairs.flat()), "border", "shadow-tint", "highlight"]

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
})
