import { click, focused, mount } from "@popcan/storybook-kit/dom"
import { expect, spyOn, test } from "bun:test"
import { useState } from "react"
import { PhoneLayout } from "./phone-layout"

function Mail() {
  const [open, setOpen] = useState(false)
  return (
    <PhoneLayout
      mode="narrow"
      view={open ? "detail" : "list"}
      onBack={() => setOpen(false)}
      list={<button onClick={() => setOpen(true)}>Open</button>}
      detail={<p>The message</p>}
      listLabel="Messages"
      detailLabel="Message"
    />
  )
}

async function openAt(top: number) {
  const rect = spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 320, 900))
  const rects = spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([] as unknown as DOMRectList)
  const scrolled: (string | null)[] = []
  const scroll = spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(function (this: HTMLElement) {
    scrolled.push(this.getAttribute("aria-label"))
  })
  const page = await mount(<Mail />)
  try {
    await click(page.container.querySelector("button")!)
    const heard = focused()?.getAttribute("aria-label")
    await click(page.container.querySelector('[data-slot="phone-layout-header"] button')!)
    return { scrolled, heard, back: focused()?.getAttribute("aria-label") }
  } finally {
    await page.unmount()
    for (const spy of [rect, rects, scroll]) spy.mockRestore()
  }
}

test("a pane that opens above the visible part is scrolled to its start", async () => {
  expect(await openAt(-600)).toEqual({ scrolled: ["Message", "Messages"], heard: "Message", back: "Messages" })
})

test("a pane whose start is visible stays where it is", async () => {
  expect((await openAt(80)).scrolled).toEqual([])
})
