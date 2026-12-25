import { click, mount, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { useState } from "react"
import { AddWidgetTile } from "./add-widget-tile"
import { WidgetCard } from "./widget-card"
import { WidgetMosaic, WidgetMosaicItem } from "./widget-mosaic"

let page: Mounted | undefined

afterEach(async () => {
  await page?.unmount()
  page = undefined
  document.body.replaceChildren()
})

function button(name: string): HTMLButtonElement {
  const found = document.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)
  if (!found) throw new Error(`no button ${name}`)
  return found
}

const titles = () => [...document.querySelectorAll<HTMLElement>("li[data-title]")].map((item) => item.dataset.title)
const status = () => document.querySelector('[data-slot="widget-mosaic"] > [role="status"]')?.textContent

function Board({ arranging = true }: { arranging?: boolean }) {
  const [list, setList] = useState(["Card", "Steps", "Parcel"])
  const swap = (at: number, by: number) => {
    const next = [...list]
    const [moved = ""] = next.splice(at, 1)
    next.splice(at + by, 0, moved)
    setList(next)
  }
  return (
    <WidgetMosaic arranging={arranging}>
      {list.map((title, at) => (
        <WidgetMosaicItem
          key={title}
          title={title}
          size="m"
          onEarlier={at > 0 ? () => swap(at, -1) : undefined}
          onLater={at < list.length - 1 ? () => swap(at, 1) : undefined}
          onRemove={() => setList(list.filter((one) => one !== title))}
        >
          <WidgetCard title={title} flat="green">
            <button type="button">Run {title}</button>
          </WidgetCard>
        </WidgetMosaicItem>
      ))}
      {arranging && (
        <WidgetMosaicItem>
          <AddWidgetTile />
        </WidgetMosaicItem>
      )}
    </WidgetMosaic>
  )
}

const one = (left: boolean) => (
  <WidgetMosaic arranging>
    {left && (
      <WidgetMosaicItem title="Card" onRemove={() => {}}>
        <WidgetCard title="Card" />
      </WidgetMosaicItem>
    )}
  </WidgetMosaic>
)

describe("WidgetMosaic", () => {
  test("only the Arrange state has tools, and then a card does not act", async () => {
    page = await mount(<Board arranging={false} />)
    const card = document.querySelector('[data-slot="widget-mosaic-card"]')
    expect(card?.hasAttribute("inert")).toBe(false)
    expect(document.querySelector('[data-slot="widget-mosaic-tools"]')).toBeNull()
    await page.rerender(<Board />)
    expect(document.querySelector('[data-slot="widget-mosaic-card"]')).toBe(card)
    expect(card?.hasAttribute("inert")).toBe(true)
    expect(document.querySelectorAll('[data-slot="widget-mosaic-tools"]')).toHaveLength(3)
    const add = document.querySelector('[data-slot="add-widget-tile"]')
    expect(add?.closest("[inert]")).toBeNull()
  })

  test("a card moves with its buttons, keeps the focus and says where it is", async () => {
    page = await mount(<Board />)
    await click(button("Move Card later"))
    expect(titles()).toEqual(["Steps", "Card", "Parcel"])
    expect(status()).toBe("Card, 2 of 3")
    expect(document.activeElement).toBe(button("Move Card later"))
    await click(button("Move Card later"))
    expect(titles()).toEqual(["Steps", "Parcel", "Card"])
    expect(button("Move Card later").getAttribute("aria-disabled")).toBe("true")
    expect(document.activeElement).toBe(button("Move Card later"))
    await click(button("Move Card later"))
    expect(titles()).toEqual(["Steps", "Parcel", "Card"])
    expect(status()).toBe("Card, 3 of 3")
  })

  test("after Remove the focus goes to the next card, then to what is left", async () => {
    page = await mount(<Board />)
    await click(button("Remove Card"))
    expect(titles()).toEqual(["Steps", "Parcel"])
    expect(document.activeElement).toBe(button("Remove Steps"))
    await click(button("Remove Parcel"))
    expect(document.activeElement).toBe(document.querySelector('[data-slot="add-widget-tile"]'))
  })

  test("a moved card is brought back into view", async () => {
    page = await mount(<Board />)
    const item = button("Move Card later").closest("li")
    if (!item) throw new Error("no card")
    const seen = mock((_options?: unknown) => {})
    item.scrollIntoView = seen
    await click(button("Move Card later"))
    expect(seen.mock.calls).toEqual([[{ block: "nearest" }]])
  })

  test("every tool keeps the slot that makes it large with large text", async () => {
    page = await mount(<Board />)
    const tools = [...document.querySelectorAll('[data-slot="widget-mosaic-tools"] button')]
    expect(tools).toHaveLength(9)
    expect(tools.every((tool) => tool.getAttribute("data-slot") === "button")).toBe(true)
  })

  test("with nothing left the focus stays in the mosaic", async () => {
    page = await mount(one(true))
    await click(button("Remove Card"))
    await page.rerender(one(false))
    expect(document.activeElement).toBe(document.querySelector('[data-slot="widget-mosaic"] > ul'))
  })

  test("columns and spans follow the width of the mosaic, one column has no spans", async () => {
    page = await mount(<Board />)
    const list = document.querySelector('[data-slot="widget-mosaic"] > ul')
    expect(list?.className).toMatch(/(^| )grid-cols-1( |$)/)
    expect(list?.className).toContain("@xs/widget-mosaic:grid-cols-2")
    expect(list?.className).toContain("@3xl/widget-mosaic:grid-cols-4")
    const item = document.querySelector("li[data-title]")
    expect(item?.className).toContain("@xs/widget-mosaic:col-span-2")
    expect(item?.className).not.toMatch(/(^| )col-span-2/)
  })
})
