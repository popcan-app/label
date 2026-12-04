import { expect, test } from "bun:test"
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"

const src = import.meta.dir

function components(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return components(path)
    if (!entry.name.endsWith(".tsx") || entry.name.endsWith(".stories.tsx") || entry.name.endsWith(".test.tsx")) {
      return []
    }
    return [path]
  })
}

test("every component has a sibling story", () => {
  const missing = components(src)
    .filter((file) => !existsSync(file.replace(/\.tsx$/, ".stories.tsx")))
    .map((file) => file.slice(src.length + 1))
  expect(missing).toEqual([])
})
