import { click, focused, mount, typeInto, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { useState } from "react"
import { WaitingRow } from "./agent/waiting-row"
import { CallCard, CallFace, CallHead, CallToggle } from "./comms/call-card"
import { TalkTimeline, type TalkDay } from "./comms/talk-timeline"
import { ConsentBlock } from "./consent-block"
import { CopyField } from "./data-display/copy-field"
import { PublishWarning } from "./pages/publish-warning"
import { SettingsGroup, SettingsRow } from "./settings/settings-layout"
import { SettingsMap, type SettingsMapGroup } from "./settings/settings-map"
import { SplitFrame } from "./shell/split-frame"

let mounted: Mounted | undefined
const wideMedia = window.matchMedia.bind(window)
const noop = () => {}
const icon = <svg />
const pay = <button type="button">Pay</button>

function narrowScreen() {
  window.matchMedia = ((media: string) => ({
    media,
    matches: true,
    addEventListener: noop,
    removeEventListener: noop,
  })) as unknown as typeof window.matchMedia
}

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  window.matchMedia = wideMedia
  document.body.replaceChildren()
})

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
function get(selector: string): HTMLElement {
  const [found] = all(selector)
  if (!found) throw new Error(`no ${selector}`)
  return found
}
function button(name: string): HTMLElement {
  const found = all("button").find((el) => (el.getAttribute("aria-label") ?? el.textContent) === name)
  if (!found) throw new Error(`no button ${name}`)
  return found
}

function Questions() {
  const [step, setStep] = useState(1)
  return (
    <>
      <SplitFrame step={`q${step}`} title={`Question ${step}`}>
        {step === 3 && <input id="field" ref={(el) => el?.focus()} />}
      </SplitFrame>
      <button type="button" onClick={() => setStep(step + 1)}>
        Continue
      </button>
    </>
  )
}

describe("SplitFrame", () => {
  test("a new question takes the focus, unless its own field already has it", async () => {
    mounted = await mount(<Questions />)
    expect(focused()?.tagName).not.toBe("H1")
    await click(button("Continue"))
    expect(focused()?.textContent).toBe("Question 2")
    await click(button("Continue"))
    expect(focused()?.id).toBe("field")
  })
})

function InsideQuestions() {
  const [step, setStep] = useState(1)
  return (
    <SplitFrame step={`q${step}`} title={`Question ${step}`}>
      <button type="button" onClick={() => setStep(step + 1)}>
        Next
      </button>
    </SplitFrame>
  )
}

test("a new question takes the focus from the button inside the one before", async () => {
  mounted = await mount(<InsideQuestions />)
  button("Next").focus()
  await click(button("Next"))
  expect(focused()?.textContent).toBe("Question 2")
})

const groups: SettingsMapGroup[] = [
  {
    id: "panel",
    label: "Panel",
    items: [
      { id: "general", label: "General", description: "Names", value: "English" },
      { id: "address", label: "Address", value: "lab.example.net", mark: { status: "warn", label: "Needs you" } },
    ],
  },
]

const generalMap = (list: boolean) => (
  <SettingsMap groups={groups} value="general" onValueChange={noop} title="General" list={list}>
    body
  </SettingsMap>
)
const listItems = () => all('[data-slot="source-list-item"]')
const ringOffset = () => Number(all("circle")[1]?.getAttribute("stroke-dashoffset"))

describe("SettingsMap", () => {
  test("a wide screen has the list and one page, a narrow one either of them", async () => {
    mounted = await mount(generalMap(true))
    expect(get('[aria-current="page"]').textContent).toBe("General")
    expect(all('[data-slot="settings-map-page"]')).toHaveLength(1)
    await mounted.unmount()

    narrowScreen()
    mounted = await mount(generalMap(true))
    expect(all('[data-slot="settings-map-page"]')).toEqual([])
    const rows = all('[data-slot="settings-map-row"]').map((el) => el.textContent)
    expect(rows).toEqual(["GeneralNamesEnglish", "AddressNeeds you"])
    await mounted.rerender(generalMap(false))
    expect(all('[data-slot="settings-map-row"]')).toEqual([])
    expect(get('[data-slot="settings-map-page"]').textContent).toContain("body")
  })

  test("search shows eight results, then all of them, and says when there are none", async () => {
    const onResult = mock((_id: string) => {})
    const results = Array.from({ length: 10 }, (_, i) => ({ id: `r${i}`, label: `Result ${i}` }))
    const map = (query: string, found: typeof results) => (
      <SettingsMap
        groups={groups}
        value="general"
        onValueChange={noop}
        title="General"
        query={query}
        onQueryChange={noop}
        results={found}
        onResult={onResult}
      />
    )
    mounted = await mount(map("night", results))
    expect(listItems()).toHaveLength(9)
    expect(get('[role="status"]').textContent).toBe("10 found")
    await click(listItems()[8]!)
    expect(listItems()).toHaveLength(10)
    await click(listItems()[9]!)
    expect(onResult).toHaveBeenCalledWith("r9")
    await mounted.rerender(map("zebra", []))
    expect(get('[data-slot="settings-map-nothing"]').textContent).toContain("“zebra”")
  })

  test("typing reaches the host", async () => {
    const onQueryChange = mock((_query: string) => {})
    mounted = await mount(
      <SettingsMap
        groups={groups}
        value="general"
        onValueChange={noop}
        title="General"
        onQueryChange={onQueryChange}
      />,
    )
    await typeInto(get("input") as HTMLInputElement, "key")
    expect(onQueryChange).toHaveBeenCalledWith("key")
  })
})

test("a plain group of settings has no box and keeps its name and description", async () => {
  mounted = await mount(
    <SettingsGroup look="plain" title="Night work" description="While you sleep">
      <SettingsRow label="Updates" />
    </SettingsGroup>,
  )
  const group = get('[data-slot="settings-group"]')
  expect(document.getElementById(group.getAttribute("aria-labelledby") ?? "")?.textContent).toBe("Night work")
  expect(group.textContent).toContain("While you sleep")
  expect(get('[data-slot="settings-group-box"]').className).not.toContain("bg-surface")
})

test("the answers of a waiting row are named by its question", async () => {
  mounted = await mount(<WaitingRow title="Pay €24.90?" actions={pay} />)
  expect(get('[data-slot="waiting-row"]').getAttribute("aria-label")).toBe("Waits for you")
  const group = get('[role="group"]')
  expect(document.getElementById(group.getAttribute("aria-labelledby") ?? "")?.textContent).toBe("Pay €24.90?")
})

describe("the call card", () => {
  test("a small card is opened by a button with the name of the caller", async () => {
    const onOpen = mock(() => {})
    mounted = await mount(
      <CallCard>
        <CallHead name="Marta Lind" onOpen={onOpen} />
      </CallCard>,
    )
    await click(button("Show the call: Marta Lind"))
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  test("a toggle says whether it is on", async () => {
    mounted = await mount(<CallToggle label="Mute" icon={icon} on />)
    expect(button("Mute").getAttribute("aria-pressed")).toBe("true")
  })

  test("the ring of the time left stays between nothing and full", async () => {
    mounted = await mount(<CallFace name="Marta" ring="left" left={4} />)
    expect(ringOffset()).toBe(0)
    await mounted.rerender(<CallFace name="Marta" ring="left" left={Number.NaN} />)
    expect(ringOffset()).toBeCloseTo(2 * Math.PI * 23)
  })
})

const days: TalkDay[] = [
  {
    id: "today",
    label: "Today",
    items: [
      { type: "message", id: "m1", direction: "in", text: "code 000000\u202E", time: "9:00", code: "000000" },
      { type: "message", id: "m2", direction: "out", text: "Hello", time: "9:01", state: "partial" },
      { type: "call", id: "c1", kind: "missed", time: "9:02" },
      { type: "call", id: "c2", kind: "in", time: "9:03", seconds: 65 },
    ],
  },
]

describe("TalkTimeline", () => {
  test("a message can be sent again, a code copied and a missed call answered", async () => {
    const onRetry = mock((_message: { id: string }) => {})
    const onCopyCode = mock((_id: string, _code: string) => {})
    const onCall = mock((_call: { id: string }) => {})
    mounted = await mount(<TalkTimeline days={days} onRetry={onRetry} onCopyCode={onCopyCode} onCall={onCall} />)
    await click(button("Send it all again"))
    expect(onRetry.mock.calls[0]?.[0].id).toBe("m2")
    await click(button("Copy the code"))
    expect(onCopyCode).toHaveBeenCalledWith("m1", "000000")
    await click(button("Call back"))
    expect(onCall.mock.calls.map(([call]) => call.id)).toEqual(["c1"])
    expect(all("button").filter((el) => el.textContent === "Call back")).toHaveLength(1)
  })

  test("text is shown without hidden characters, with its sender and the length of a call for screen readers", async () => {
    mounted = await mount(<TalkTimeline days={days} />)
    const [first] = all('[data-slot="talk-message"]')
    expect(first?.querySelector("p")?.textContent).toBe("code 000000")
    expect(first?.textContent).toStartWith("They: ")
    expect(all('[data-slot="talk-call"]')[1]?.textContent).toContain("Length 1:05")
    expect(all('[data-slot="copy-button"]')).toEqual([])
  })
})

test("a message that is cut says so", async () => {
  const items = [{ type: "message", id: "m", direction: "in", text: "a".repeat(4001), time: "9:00" }] as const
  mounted = await mount(<TalkTimeline days={[{ id: "today", label: "Today", items }]} />)
  expect(get('[data-slot="talk-message"] p').textContent).toEndWith("a… Shortened")
})

test("consent is given only with the box ticked", async () => {
  const onAgree = mock(() => {})
  mounted = await mount(<ConsentBlock title="Stash" statement="I understand" action="Open" onAgree={onAgree} />)
  await click(button("Open"))
  expect(onAgree).not.toHaveBeenCalled()
  await click(get('[role="checkbox"]'))
  await click(button("Open"))
  expect(onAgree).toHaveBeenCalledTimes(1)
})

test("a warning before publishing lists every right and every address", async () => {
  const rights = Array.from({ length: 9 }, (_, i) => ({ id: `${i}`, label: `Right ${i}`, hosts: ["a.example.net"] }))
  mounted = await mount(<PublishWarning rights={rights} />)
  expect(all("li")).toHaveLength(9)
  expect(all("bdi")).toHaveLength(9)
  await mounted.rerender(<PublishWarning rights={[]} />)
  expect(get('[data-slot="publish-warning"]').textContent).toContain("It uses nothing else of yours.")
})

test("a wrapped copy field shows the whole value and keeps a masked one covered", async () => {
  const onCopy = mock((_value: string) => {})
  mounted = await mount(<CopyField wrap label="Command" value="popcan status --all" onCopy={onCopy} />)
  expect(all("input")).toEqual([])
  expect(get('[role="group"]').getAttribute("aria-label")).toBe("Command")
  expect(get('[data-slot="copy-field-value"]').textContent).toBe("popcan status --all")
  await click(button("Copy"))
  expect(onCopy).toHaveBeenCalledWith("popcan status --all")
  await mounted.rerender(<CopyField wrap masked label="Key" value="test-key-not-real" />)
  expect(document.body.textContent).not.toContain("test-key-not-real")
  await click(button("Show"))
  expect(document.body.textContent).toContain("test-key-not-real")
})
