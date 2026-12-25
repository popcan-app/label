import { click, focused, mount } from "@popcan/storybook-kit/dom"
import { expect, spyOn, test } from "bun:test"
import { useMemo, useState } from "react"
import { PhoneLayout } from "./phone-layout"

const message = <p>The message</p>

function Mail() {
  const [open, setOpen] = useState(false)
  const list = useMemo(() => <button onClick={() => setOpen(true)}>Open</button>, [])
  return (
    <PhoneLayout
      mode="narrow"
      view={open ? "detail" : "list"}
      onBack={() => setOpen(false)}
      list={list}
      detail={message}
      listLabel="Messages"
      detailLabel="Message"
    />
  )
}

async function openAndBack(columns: 1 | 2) {
  const hidden = columns === 1 ? [] : [new DOMRect(0, 0, 320, 900)]
  const rects = spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue(hidden as unknown as DOMRectList)
  const scrolled: unknown[] = []
  const scroll = spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(function (this: HTMLElement, how) {
    scrolled.push([this.dataset.slot, how])
  })
  const page = await mount(<Mail />)
  try {
    await click(page.container.querySelector("button")!)
    const heard = focused()?.getAttribute("aria-label")
    await click(page.container.querySelector('[data-slot="phone-layout-header"] button')!)
    return { scrolled, heard, back: focused()?.getAttribute("aria-label") }
  } finally {
    await page.unmount()
    for (const spy of [rects, scroll]) spy.mockRestore()
  }
}

test("one column brings its start into view and never scrolls to the pane that is still sliding in", async () => {
  const start = ["phone-layout-start", { block: "nearest" }]
  expect(await openAndBack(1)).toEqual({ scrolled: [start, start], heard: "Message", back: "Messages" })
})

test("two columns stay where they are", async () => {
  expect((await openAndBack(2)).scrolled).toEqual([])
})
