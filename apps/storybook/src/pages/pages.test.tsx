import { expect, test } from "bun:test"
import { readdirSync } from "node:fs"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as shell from "./shell.stories"

interface StoryLike {
  render: () => ReactNode
}

const { default: meta, ...stories } = shell

test("the shell is the only page outside the quiet ones", () => {
  expect(readdirSync(import.meta.dir).filter((file) => file.endsWith(".stories.tsx"))).toEqual(["shell.stories.tsx"])
  expect(meta.parameters.layout).toBe("fullscreen")
  expect(meta.tags).toContain("!autodocs")
})

test.each(Object.entries(stories) as [string, StoryLike][])("%s renders the shell and its section", (_, story) => {
  const markup = renderToStaticMarkup(story.render())
  expect(markup).toContain('data-slot="app-shell"')
  expect(markup).toMatch(/aria-(current="page"|selected="true")/)
})
