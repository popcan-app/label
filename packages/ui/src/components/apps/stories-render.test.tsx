import { describe, expect, test } from "bun:test"
import { createElement, type ComponentType, type ReactNode } from "react"
import { readdirSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"

interface StoryLike {
  args?: Record<string, unknown>
  render?: (args: Record<string, unknown>) => ReactNode
}

interface Meta extends StoryLike {
  component: ComponentType<Record<string, unknown>>
}

const files = readdirSync(import.meta.dir).filter((name) => name.endsWith(".stories.tsx"))

describe("every Apps story renders", () => {
  test.each(files)("%s", async (file) => {
    const { default: meta, ...stories } = (await import(`./${file}`)) as { default: Meta } & Record<string, StoryLike>
    expect(Object.keys(stories)).toContain("AllLooks")
    expect(Object.keys(stories)).toContain("RightToLeft")
    for (const [name, story] of Object.entries(stories)) {
      const args = { ...meta.args, ...story.args }
      const render = story.render ?? meta.render
      const markup = renderToStaticMarkup(render ? render(args) : createElement(meta.component, args))
      expect(`${name}:${markup.length > 0}`).toBe(`${name}:true`)
      expect(markup).not.toContain("undefined")
      expect(markup).not.toContain("NaN")
      expect(markup).not.toContain("[object Object]")
    }
  })
})
