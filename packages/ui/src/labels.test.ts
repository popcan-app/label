import { expect, test } from "bun:test"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import * as kit from "./index"
import { expectLabelConsts, labelConsts } from "./lib/label-consts.test-helper"

const src = import.meta.dir

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "ui" ? [] : sources(path)
    if (!/\.tsx?$/.test(entry.name) || /\.(test|stories)\.tsx?$/.test(entry.name)) return []
    if (entry.name.includes("test-helper")) return []
    return [path]
  })
}

const declared = sources(join(src, "components")).flatMap((file) =>
  [...readFileSync(file, "utf8").matchAll(/^export const ([a-z][A-Za-z]*Labels)\b(?!\s*=\s*\d)/gm)].map(
    (match) => match[1] ?? "",
  ),
)

test("every declared labels const is exported once from the kit index", () => {
  const exported = kit as Record<string, unknown>
  expect(declared.filter((name) => exported[name] === undefined)).toEqual([])
  expect(declared.filter((name, index) => declared.indexOf(name) !== index)).toEqual([])
})

test("every labels const in the kit index holds strings, functions or nested labels", () => {
  const consts = labelConsts(kit)
  expect(Object.keys(consts).length).toBeGreaterThanOrEqual(declared.length)
  expectLabelConsts(consts)
})
