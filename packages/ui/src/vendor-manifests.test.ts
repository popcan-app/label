import { describe, expect, test } from "bun:test"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const packagesDir = join(import.meta.dir, "..", "..")
const vendored = ["tokens", "ui", "brand", "can"]
const vendoredNames = new Set(vendored.map((name) => `@popcan/${name}`))
const dropped = /\.(?:test|stories)\.tsx?$|\.test-helper\.ts$/

interface Manifest {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.tsx?$/.test(entry) && !dropped.test(entry) ? [path] : []
  })
}

describe("vendored packages", () => {
  test.each(vendored)("%s has no devDependencies and no workspace link outside the vendored set", (name) => {
    const manifest = JSON.parse(readFileSync(join(packagesDir, name, "package.json"), "utf8")) as Manifest
    expect(manifest.devDependencies).toBeUndefined()
    for (const [dependency, version] of Object.entries({ ...manifest.dependencies, ...manifest.peerDependencies })) {
      if (version.startsWith("workspace:")) expect(vendoredNames.has(dependency)).toBe(true)
    }
  })

  test.each(vendored)("%s ships no code that needs the storybook kit", (name) => {
    for (const file of sources(join(packagesDir, name, "src"))) {
      expect({ file, imports: readFileSync(file, "utf8").includes("@popcan/storybook-kit") }).toEqual({
        file,
        imports: false,
      })
    }
  })
})
