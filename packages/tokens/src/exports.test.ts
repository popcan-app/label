import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dir, "..")
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { exports: Record<string, string> }

describe("@popcan/tokens exports", () => {
  test.each(Object.entries(manifest.exports))("%s resolves to a file", (_, target) => {
    expect(existsSync(join(root, target))).toBe(true)
  })

  test("index.css imports every other stylesheet", () => {
    const index = readFileSync(join(root, "src/index.css"), "utf8")
    const others = Object.values(manifest.exports)
      .filter((target) => target.endsWith(".css") && target !== "./src/index.css")
      .map((target) => target.replace("./src/", "./"))
    for (const file of others) expect(index).toContain(`@import "${file}"`)
  })
})
