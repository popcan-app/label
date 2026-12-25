import { click, focused, mount, press, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { useMemo, useState } from "react"
import { BottomPanel } from "./bottom-panel"
import { DevelopFrame, DevelopSide } from "./develop-frame"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const editor = <textarea aria-label="Source" defaultValue="kept" />
const output = <p>output body</p>
const side = (
  <DevelopSide
    label="Side"
    tabs={[
      { id: "phone", label: "Phone", content: "the phone" },
      { id: "changes", label: "Changes", count: 2, countLabel: "2 changed files", content: "the changes" },
    ]}
  />
)

function Frame({ mode, dir }: { mode: "narrow" | "wide"; dir?: "rtl" }) {
  const [open, setOpen] = useState(true)
  const [height, setHeight] = useState(208)
  const [width, setWidth] = useState(304)
  const panel = useMemo(
    () => (
      <BottomPanel
        label="Runs and output"
        open={open}
        onOpenChange={setOpen}
        runs="runs body"
        output={output}
        problems="problems body"
      />
    ),
    [open],
  )
  return (
    <DevelopFrame
      dir={dir}
      style={{ direction: dir }}
      mode={mode}
      panelOpen={open}
      onPanelOpenChange={setOpen}
      panelSize={{ value: height, onValueChange: setHeight, min: 120, max: 400, resetValue: 208 }}
      sideSize={{ value: width, onValueChange: setWidth, min: 240, max: 480, resetValue: 304 }}
      editor={editor}
      panel={panel}
      side={side}
    />
  )
}

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!
const named = (name: string) =>
  [...document.querySelectorAll<HTMLElement>("button, [role=separator]")].find(
    (element) => element.getAttribute("aria-label") === name || element.textContent === name,
  )!
const away = (name: string) => slot(name).className.split(" ").includes("hidden")

describe("DevelopFrame", () => {
  test("both dividers move with the keyboard and stay within their bounds", async () => {
    mounted = await mount(<Frame mode="wide" />)
    const lower = named("Resize runs and output")
    expect(lower.getAttribute("aria-orientation")).toBe("horizontal")
    lower.focus()
    await press("ArrowUp")
    expect(lower.getAttribute("aria-valuenow")).toBe("224")
    await press("ArrowDown")
    await press("ArrowDown")
    expect(lower.getAttribute("aria-valuenow")).toBe("192")
    await press("ArrowLeft")
    expect(lower.getAttribute("aria-valuenow")).toBe("192")
    await press("End")
    expect(lower.getAttribute("aria-valuenow")).toBe("400")
    await press("Enter")
    expect(lower.getAttribute("aria-valuenow")).toBe("208")
    expect(slot("develop-frame").style.getPropertyValue("--develop-panel")).toBe("13rem")
    const beside = named("Resize phone and changes")
    beside.focus()
    await press("ArrowLeft")
    expect(beside.getAttribute("aria-valuenow")).toBe("320")
  })

  test("in a right-to-left page the side grows the other way", async () => {
    mounted = await mount(<Frame mode="wide" dir="rtl" />)
    const beside = named("Resize phone and changes")
    beside.focus()
    await press("ArrowRight")
    expect(beside.getAttribute("aria-valuenow")).toBe("320")
  })

  test("the panel closes to its tabs, keeps the focus and opens at the pressed tab", async () => {
    mounted = await mount(<Frame mode="wide" />)
    await click(named("Close panel"))
    expect(slot("bottom-panel").dataset.state).toBe("closed")
    expect(named("Resize runs and output")).toBeUndefined()
    expect(document.querySelector('[data-slot="bottom-panel-body"]:not([hidden])')).toBeNull()
    expect(focused()?.getAttribute("aria-label")).toBe("Open panel")
    await click(named("Output"))
    expect(slot("bottom-panel").dataset.state).toBe("open")
    expect(document.querySelector('[data-slot="bottom-panel-body"]:not([hidden])')?.textContent).toBe("output body")
  })

  test("one part shows at a time and what was typed in the editor stays", async () => {
    mounted = await mount(<Frame mode="narrow" />)
    expect([away("develop-frame-editor"), away("develop-frame-panel"), away("develop-frame-side")]).toEqual([
      false,
      true,
      true,
    ])
    document.querySelector("textarea")!.value = "typed"
    await click(named("Phone and changes"))
    expect([away("develop-frame-main"), away("develop-frame-side")]).toEqual([true, false])
    await click(named("Editor"))
    expect(document.querySelector("textarea")!.value).toBe("typed")
  })

  test("closing the shown panel returns to the editor with the focus, and choosing it opens it again", async () => {
    mounted = await mount(<Frame mode="narrow" />)
    const rects = spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([] as unknown as DOMRectList)
    try {
      await click(document.querySelectorAll('[role="radio"]')[1]!)
      expect(slot("develop-frame").dataset.part).toBe("panel")
      await click(named("Close panel"))
      expect(slot("develop-frame").dataset.part).toBe("editor")
      expect(focused()).toBe(slot("develop-frame-editor"))
      expect(away("develop-frame-panel")).toBe(true)
      await click(document.querySelectorAll('[role="radio"]')[1]!)
      expect(slot("bottom-panel").dataset.state).toBe("open")
      expect(slot("develop-frame").dataset.part).toBe("panel")
    } finally {
      rects.mockRestore()
    }
  })

  test("the side counts its changes in words", async () => {
    mounted = await mount(<Frame mode="wide" />)
    const tab = [...document.querySelectorAll('[role="tab"]')].find((item) => item.textContent?.startsWith("Changes"))!
    expect(tab.innerHTML).toContain("2 changed files")
    await click(tab)
    expect(slot("develop-frame-side").textContent).toContain("the changes")
  })
})
