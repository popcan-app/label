import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { contrast } from "./contrast"

const css = readFileSync(join(import.meta.dir, "theme.css"), "utf8")

function token(name: string): string {
  return new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6});`).exec(css)?.[1] ?? ""
}

const darkInk = new Set(["amber", "yellow"])
const colors = [...css.matchAll(/--color-app-([a-z]+):\s*#/g)].map((m) => m[1] ?? "").filter((name) => name !== "ink")

describe("app colours", () => {
  test("there are enough to tell apps apart", () => {
    expect(colors.length).toBeGreaterThanOrEqual(12)
  })

  test.each(colors)("the initial on %s reaches 3:1", (name) => {
    const ink = token(darkInk.has(name) ? "app-ink-dark" : "app-ink")
    expect(contrast(token(`app-${name}`), ink)).toBeGreaterThanOrEqual(3)
  })
})
