import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dir, "..")
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { exports: Record<string, string> }

describe("@popcan/storybook-kit exports", () => {
  test.each(Object.entries(manifest.exports))("%s resolves to a file", (_, target) => {
    expect(existsSync(join(root, target))).toBe(true)
  })
})
