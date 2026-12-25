import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as apps from "./apps.stories"
import * as develop from "./develop.stories"
import * as phone from "./phone.stories"

const pages = {
  "Pages/Apps (quiet)": { stories: apps, slots: ["store-row", "installed-app-row"] },
  "Pages/Develop": {
    stories: develop,
    slots: ["editor-tabs", "bottom-panel", "develop-frame-side"],
  },
  "Pages/Phone": { stories: phone, slots: ["screen-list", "screen-preview", "setup-list"] },
}

describe("quiet pages", () => {
  for (const [title, { stories, slots }] of Object.entries(pages)) {
    test(`${title} renders every story with one heading and its own pieces`, () => {
      const { default: meta, ...rest } = stories
      expect(meta.title).toBe(title)
      expect(meta.parameters.layout).toBe("fullscreen")
      for (const [name, story] of Object.entries(rest) as [string, { render: () => ReactNode }][]) {
        const markup = renderToStaticMarkup(story.render())
        expect(`${name} ${markup.match(/<h1/g)?.length}`).toBe(`${name} 1`)
        expect(markup).not.toContain("undefined")
        if (name === "Default") for (const slot of slots) expect(markup).toContain(`data-slot="${slot}"`)
      }
    })
  }
})
