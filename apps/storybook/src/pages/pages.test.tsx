import { describe, expect, test } from "bun:test"
import { readdirSync } from "node:fs"
import { join } from "node:path"
import { createElement, type ComponentType, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { SECTIONS } from "./sections"

interface StoryLike {
  args?: Record<string, unknown>
  render?: (args: Record<string, unknown>, context: unknown) => ReactNode
}

interface MetaLike extends StoryLike {
  title: string
  component?: ComponentType<Record<string, unknown>>
  parameters?: { layout?: string }
  tags?: string[]
}

const dir = import.meta.dir
const files = readdirSync(dir).filter((f) => f.endsWith(".stories.tsx"))
const modules = await Promise.all(
  files.map(async (file) => ({ file, mod: (await import(join(dir, file))) as Record<string, unknown> })),
)

function storiesOf(mod: Record<string, unknown>): [string, StoryLike][] {
  return Object.entries(mod).filter(([name]) => name !== "default") as [string, StoryLike][]
}

describe("pages", () => {
  test("every section has exactly one page titled after it", () => {
    for (const s of SECTIONS) {
      const found = modules.filter(({ mod }) => (mod.default as MetaLike).title === `Pages/${s.label}`)
      expect(found.map((m) => m.file)).toEqual([`${s.id}.stories.tsx`])
    }
    expect(files).toHaveLength(SECTIONS.length)
  })

  test("every page is full screen without a docs page", () => {
    for (const { mod } of modules) {
      const meta = mod.default as MetaLike
      expect(meta.parameters?.layout).toBe("fullscreen")
      expect(meta.tags).toContain("!autodocs")
    }
  })

  for (const { file, mod } of modules) {
    const meta = mod.default as MetaLike
    for (const [name, story] of storiesOf(mod)) {
      test(`${file} ${name} renders the app window and its section`, () => {
        const args = { ...meta.args, ...story.args }
        const render = story.render ?? meta.render
        function Harness() {
          if (render) return render(args, { args })
          if (meta.component) return createElement(meta.component, args)
          return null
        }
        const markup = renderToStaticMarkup(createElement(Harness))
        expect(markup).toContain('data-slot="app-window"')
        expect(markup).toContain('aria-current="page"')
      })
    }
  }
})
