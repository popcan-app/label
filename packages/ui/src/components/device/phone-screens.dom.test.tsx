import { click, focused, mount, press, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { useState } from "react"
import { ScreenList, ScreenPreview, ScreenRequest, type PhoneScreenItem } from "./phone-screens"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const screens: PhoneScreenItem[] = [
  { id: "own", title: "Your screen", app: "Greenleaf", state: "own" },
  { id: "parcels", title: "Find my parcels", app: "Parcelo", state: "working" },
  { id: "bank", title: "Get the statement", app: "Bankly", state: "needs-you" },
]

function List({ dir }: { dir?: "rtl" }) {
  const [value, setValue] = useState("own")
  return <ScreenList style={{ direction: dir }} screens={screens} value={value} onValueChange={setValue} />
}

const items = () => [...document.querySelectorAll<HTMLElement>('[data-slot="source-list-item"]')]

describe("ScreenList", () => {
  test("says every state in words and marks one chosen screen", async () => {
    mounted = await mount(<List />)
    expect(items().map((item) => item.textContent?.split("· ")[1])).toEqual(["Yours", "Working", "Needs you"])
    await click(items()[2]!)
    expect(items().map((item) => item.hasAttribute("aria-current"))).toEqual([false, false, true])
  })

  test("arrows move along the list and along the row, mirrored in a right-to-left page", async () => {
    mounted = await mount(<List />)
    items()[0]!.focus()
    await press("ArrowRight")
    expect(focused()).toBe(items()[1]!)
    await press("ArrowDown")
    expect(focused()).toBe(items()[2]!)
    await press("ArrowRight")
    expect(focused()).toBe(items()[2]!)
    await press("ArrowLeft")
    expect(focused()).toBe(items()[1]!)
    await mounted.rerender(<List dir="rtl" />)
    await press("ArrowRight")
    expect(focused()).toBe(items()[0]!)
  })

  test("a row scrolls to the chosen screen when that lies outside it", async () => {
    const rects = spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      if (this.tagName === "UL") return new DOMRect(0, 0, 300, 50)
      return new DOMRect(this.querySelector("[aria-current]") ? 700 : 0, 0, 200, 50)
    })
    try {
      mounted = await mount(<ScreenList mode="narrow" screens={screens} value="bank" onValueChange={() => {}} />)
      expect(document.querySelector("ul")!.scrollLeft).toBe(600)
    } finally {
      rects.mockRestore()
    }
  })
})

const request = <ScreenRequest title="Sign in here" actions="buttons" />

describe("ScreenPreview", () => {
  test("a request appears inside a live region that was there before", async () => {
    mounted = await mount(<ScreenPreview title="Statement" />)
    const live = document.querySelector('[data-slot="screen-preview-request"]')
    expect(live?.getAttribute("aria-live")).toBe("polite")
    await mounted.rerender(<ScreenPreview title="Statement" request={request} />)
    expect(document.querySelector('[data-slot="screen-preview-request"]')).toBe(live)
    expect(live?.querySelector('[role="group"]')?.textContent).toContain("Sign in here")
  })

  test("only a task has something to open", async () => {
    let opened = 0
    mounted = await mount(<ScreenPreview title="Your screen" />)
    expect(document.querySelector("button")).toBeNull()
    await mounted.rerender(<ScreenPreview title="Statement" onOpenTask={() => opened++} />)
    await click(document.querySelector("button")!)
    expect(opened).toBe(1)
  })
})
