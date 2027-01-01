import { describe, expect, test } from "bun:test"
import { createElement, type ComponentProps, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as apps from "./apps.stories"
import * as develop from "./develop.stories"
import * as home from "./home.stories"
import * as phone from "./phone.stories"
import * as wallet from "./wallet.stories"

const pages = {
  "Pages/Apps (quiet)": { stories: apps, slots: ["store-row", "installed-app-row"] },
  "Pages/Develop": {
    stories: develop,
    slots: ["editor-tabs", "bottom-panel", "develop-frame-side"],
  },
  "Pages/Phone": { stories: phone, slots: ["screen-list", "screen-preview", "setup-list"] },
  "Pages/Wallet": { stories: wallet, slots: ["wallet-face", "purchase-row", "coupon-tile", "offer-tile"] },
}

function expectShell(name: string, markup: string) {
  expect(`${name} ${markup.match(/<h1/g)?.length}`).toBe(`${name} 1`)
  expect(`${name} ${markup.match(/<main/g)?.length}`).toBe(`${name} 1`)
  expect(markup).toContain('data-slot="app-shell"')
  expect(markup).toMatch(/aria-(current="page"|selected="true")/)
}

describe("quiet pages", () => {
  test("Pages/Quiet home renders every story in the shell", () => {
    const { default: meta, ...stories } = home
    for (const [name, story] of Object.entries(stories)) {
      const args: ComponentProps<typeof meta.component> = story.args ?? {}
      expectShell(name, renderToStaticMarkup(createElement(meta.component, args)))
    }
  })

  for (const [title, { stories, slots }] of Object.entries(pages)) {
    test(`${title} renders every story with one heading and its own pieces`, () => {
      const { default: meta, ...rest } = stories
      expect(meta.title).toBe(title)
      expect(meta.parameters.layout).toBe("fullscreen")
      for (const [name, story] of Object.entries(rest) as [string, { render: () => ReactNode }][]) {
        const markup = renderToStaticMarkup(story.render())
        expectShell(name, markup)
        expect(markup).not.toContain("undefined")
        if (name === "Default") for (const slot of slots) expect(markup).toContain(`data-slot="${slot}"`)
      }
    })
  }
})
