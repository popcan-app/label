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
const shellPages = new Set(["shell.stories.tsx"])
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
    expect(files.filter((file) => !shellPages.has(file))).toHaveLength(SECTIONS.length)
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
        expect(markup).toContain(shellPages.has(file) ? 'data-slot="app-shell"' : 'data-slot="app-window"')
        expect(markup).toMatch(shellPages.has(file) ? /aria-(current="page"|selected="true")/ : /aria-current="page"/)
      })
    }
  }
})

function renderStory(file: string, name: string): string {
  const found = modules.find((m) => m.file === file)
  if (!found) throw new Error(`no page ${file}`)
  const meta = found.mod.default as MetaLike
  const story = found.mod[name] as StoryLike
  const args = { ...meta.args, ...story.args }
  const render = story.render ?? meta.render
  function Harness() {
    if (render) return render(args, { args })
    if (meta.component) return createElement(meta.component, args)
    return null
  }
  return renderToStaticMarkup(createElement(Harness))
}

describe("popcan.app pages", () => {
  test("news shows as many new posts as the sidebar counts", () => {
    const news = SECTIONS.find((s) => s.id === "news")
    expect(renderStory("news.stories.tsx", "Default")).toContain(`${news?.count} new`)
  })

  test("news renders posts as text, never HTML", () => {
    const markup = renderStory("news.stories.tsx", "Default")
    expect(markup).toContain('data-slot="news-article"')
    expect(markup).not.toContain("<script")
    expect(markup).not.toContain("javascript:")
  })

  test("news with the link off fetches nothing and explains why", () => {
    const markup = renderStory("news.stories.tsx", "LinkOff")
    expect(markup).toContain('data-slot="integration-off-notice"')
    expect(markup).not.toContain('data-slot="news-card"')
  })

  test("hosting links go through popcan.app referrals", () => {
    const markup = renderStory("hosting.stories.tsx", "Default")
    const links = [...markup.matchAll(/href="([^"#][^"]*)"/g)].map((m) => m[1])
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) expect(link).toMatch(/^https:\/\/popcan\.app\/r\/[\w-]+(\/[\w-]+)?$/)
  })

  test("hosting with the integration off has no links and greys providers", () => {
    const markup = renderStory("hosting.stories.tsx", "IntegrationOff")
    expect(markup).toContain('data-slot="integration-off-notice"')
    expect(markup).not.toContain("popcan.app/r/")
    expect(markup).toContain('data-slot="provider-card" data-disabled="true"')
  })
})
