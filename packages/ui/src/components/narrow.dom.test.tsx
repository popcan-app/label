import { click, focused, mount, press, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, test } from "bun:test"
import { act, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { Field } from "./field"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { AppShell } from "./shell/app-shell"
import { PageHeader } from "./shell/page-header"
import { InboxButton, ShellBar } from "./shell/shell-top"

let mounted: Mounted | undefined
const wideMedia = window.matchMedia.bind(window)
let changed = new Set<() => void>()
let narrow = false

function screen(next: boolean) {
  narrow = next
  window.matchMedia = ((media: string) => ({
    media,
    get matches() {
      return narrow
    },
    addEventListener: (_: string, call: () => void) => changed.add(call),
    removeEventListener: (_: string, call: () => void) => changed.delete(call),
  })) as unknown as typeof window.matchMedia
}

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  changed = new Set()
  window.matchMedia = wideMedia
  document.body.replaceChildren()
})

const views = ["Day", "Week", "Month", "Year"]
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]

function Views({ count = 4, fold }: { count?: number; fold?: "never" }) {
  const [view, setView] = useState("Day")
  return (
    <>
      <SegmentedControl aria-label="View" value={view} onValueChange={setView} fold={fold}>
        {views.slice(0, count).map((name) => (
          <SegmentedControlItem key={name} value={name} disabled={name === "Month"}>
            {name}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <output>{view}</output>
    </>
  )
}

describe("SegmentedControl on a narrow screen", () => {
  test("four items become a list button that chooses the same values", async () => {
    screen(true)
    mounted = await mount(<Views />)
    expect(all('[role="radio"]')).toEqual([])
    const [button] = all('[role="combobox"]')
    expect(button?.getAttribute("aria-label")).toBe("View")
    expect(button?.textContent).toContain("Day")
    await click(button!)
    await settle()
    const options = all('[role="option"]')
    expect(options.map((x) => x.textContent)).toEqual(views)
    expect(options[2]?.getAttribute("aria-disabled")).toBe("true")
    await press("Enter", {}, options[1])
    await settle()
    expect(document.querySelector("output")?.textContent).toBe("Week")
  })

  test("three items, a wide screen and fold never keep the row", async () => {
    screen(true)
    mounted = await mount(
      <>
        <Views count={3} />
        <Views fold="never" />
      </>,
    )
    expect(all('[role="radio"]')).toHaveLength(7)
    expect(all('[role="combobox"]')).toEqual([])
  })

  test("the choice stays when the window crosses the limit", async () => {
    screen(false)
    mounted = await mount(
      <SegmentedControl aria-label="View" defaultValue="Day">
        {views.map((name) => (
          <SegmentedControlItem key={name} value={name}>
            {name}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>,
    )
    await click(all('[role="radio"]')[3]!)
    narrow = true
    await act(async () => {
      for (const call of changed) call()
    })
    expect(all('[role="combobox"]')[0]?.textContent).toContain("Year")
  })

  test("the list button keeps the id and the description of the row", async () => {
    screen(true)
    mounted = await mount(
      <SegmentedControl id="view" aria-label="View" aria-describedby="hint" defaultValue="Day">
        {views.map((name) => (
          <SegmentedControlItem key={name} value={name}>
            {name}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>,
    )
    const [button] = all('[role="combobox"]')
    expect(button?.id).toBe("view")
    expect(button?.getAttribute("aria-describedby")).toBe("hint")
  })

  test("the label of a field names the list button", async () => {
    screen(true)
    mounted = await mount(
      <Field label="Text size">
        <SegmentedControl defaultValue="Day">
          {views.map((name) => (
            <SegmentedControlItem key={name} value={name}>
              {name}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </Field>,
    )
    expect(all("label")[0]?.getAttribute("for")).toBe(all('[role="combobox"]')[0]?.id)
  })
})

const bell = <InboxButton size="lg" count={2} />
const calls = <PageHeader title="Calls" inbox={bell} />
const conversation = <PageHeader title="Marta Lind" inbox={bell} onBack={() => {}} />

function Portalled() {
  const [place, setPlace] = useState<HTMLElement | null>(null)
  const header = useMemo(() => <div ref={setPlace} />, [])
  return (
    <AppShell sidebar="side" header={header}>
      {place && createPortal(calls, place)}
    </AppShell>
  )
}

const bar = <ShellBar mark="P" onSearch={() => {}} />

describe("one line on top of a narrow screen", () => {
  test("a top page has the menu and the bell in its header and no second line", async () => {
    mounted = await mount(
      <AppShell sidebar="side" header={calls}>
        content
      </AppShell>,
    )
    expect(all('[data-slot="app-shell-bar"]')).toEqual([])
    const [menu] = all('[data-slot="page-header"] button[aria-label="Menu"]')
    expect(all('[data-slot="page-header-inbox"] [data-slot="inbox-button"]')).toHaveLength(1)
    await click(menu!)
    await settle()
    expect(all('[data-slot="app-shell-drawer"]')).toHaveLength(1)
    await act(async () => {
      document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    })
    await settle()
    expect(focused()).toBe(menu!)
  })

  test("a page that puts its header into the shell through a portal has the menu too", async () => {
    mounted = await mount(<Portalled />)
    const [menu] = all('[data-slot="page-header"] button[aria-label="Menu"]')
    expect(menu).toBeDefined()
    await click(menu!)
    await settle()
    expect(all('[data-slot="app-shell-drawer"]')).toHaveLength(1)
  })

  test("a page inside has only the way back", async () => {
    mounted = await mount(
      <AppShell sidebar="side" header={conversation}>
        content
      </AppShell>,
    )
    expect(all('button[aria-label="Menu"]')).toEqual([])
    expect(all('[data-slot="inbox-button"]')).toEqual([])
    expect(all('button[aria-label="Back"]')).toHaveLength(1)
  })

  test("a shell with a line of its own keeps it, and a header outside a shell has no menu", async () => {
    mounted = await mount(
      <>
        <AppShell sidebar="side" bar={bar} header={calls}>
          content
        </AppShell>
        {calls}
      </>,
    )
    expect(all('[data-slot="app-shell-bar"] button[aria-label="Menu"]')).toHaveLength(1)
    expect(all('[data-slot="page-header"] button[aria-label="Menu"]')).toEqual([])
  })

  test("a page without a header keeps the line with the menu", async () => {
    mounted = await mount(<AppShell sidebar="side">content</AppShell>)
    expect(all('[data-slot="app-shell-bar"] button[aria-label="Menu"]')).toHaveLength(1)
  })
})
