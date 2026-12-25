import { click, mount, press, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { useMemo, useState } from "react"
import { MotionProvider } from "../motion/motion-provider"
import { ComposerPicker } from "./agent/composer-picker"
import { NeedsYouAction, NeedsYouRow, needsYouRowLabels, NeedsYouStrip, needsYouStripLabels } from "./needs-you"

let page: Mounted | undefined

afterEach(async () => {
  await page?.unmount()
  page = undefined
  document.body.replaceChildren()
})

function get<T extends Element>(selector: string): T {
  const found = document.querySelector<T>(selector)
  if (!found) throw new Error(`no ${selector}`)
  return found
}

const trigger = () => get<HTMLButtonElement>('[data-slot="composer-picker"]')

describe("ComposerPicker", () => {
  const options = [
    { value: "a", label: "Built-in agent" },
    { value: "b", label: "Coding assistant" },
  ]

  test("names what is chosen, opens from the keyboard and picks another", async () => {
    const onValueChange = mock((_value: string) => {})
    page = await mount(<ComposerPicker options={options} value="a" onValueChange={onValueChange} />)
    expect(trigger().getAttribute("aria-label")).toBe("Agent: Built-in agent")
    trigger().focus()
    await press("Enter")
    await settle()
    const items = [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')]
    expect(items.map((item) => [item.textContent, item.getAttribute("aria-checked")])).toEqual([
      ["Built-in agent", "true"],
      ["Coding assistant", "false"],
    ])
    const second = items[1]
    if (!second) throw new Error("no second item")
    await click(second)
    expect(onValueChange.mock.calls).toEqual([["b"]])
  })

  test("an unknown value shows the name of the field", async () => {
    page = await mount(<ComposerPicker options={options} value="gone" onValueChange={() => {}} label="Helper" />)
    expect(trigger().textContent).toBe("Helper")
    expect(trigger().getAttribute("aria-label")).toBe("Helper")
  })
})

const slot = (name: string) => get<HTMLElement>(`[data-slot="${name}"]`)

describe("NeedsYouStrip", () => {
  test("names itself by how many wait and keeps the heading when none do", async () => {
    page = await mount(
      <NeedsYouStrip count={2}>
        <NeedsYouRow title="One" />
      </NeedsYouStrip>,
    )
    const section = slot("needs-you-strip")
    expect(document.getElementById(section.getAttribute("aria-labelledby") ?? "")?.textContent).toBe(
      needsYouStripLabels.title(2),
    )
    await page.rerender(<NeedsYouStrip count={0} />)
    expect(slot("needs-you-strip-title").textContent).toBe(needsYouStripLabels.title(0))
    expect(section.querySelector("ul")).toBeNull()
    await page.rerender(<NeedsYouStrip count={0}>{false}</NeedsYouStrip>)
    expect(section.querySelector("ul")).toBeNull()
    expect([0, 1, 5].map(needsYouStripLabels.title)).toEqual([
      "Nothing needs you",
      "1 thing needs you",
      "5 things need you",
    ])
  })
})

function Pay() {
  const [done, setDone] = useState<string>()
  const actions = useMemo(() => <NeedsYouAction onClick={() => setDone("Allowed")}>Allow</NeedsYouAction>, [])
  return (
    <NeedsYouStrip count={done ? 0 : 1}>
      <NeedsYouRow title="Pay?" detail="Agent" time="14:12" done={done} actions={actions} />
    </NeedsYouStrip>
  )
}

const allow = <NeedsYouAction>Allow</NeedsYouAction>
const beside = (done?: string) => (
  <>
    <input aria-label="Search" />
    <ul>
      <NeedsYouRow title="Pay?" done={done} actions={allow} />
    </ul>
  </>
)

const form = <button type="button">BREAD20</button>
const question = (done?: string) => (
  <MotionProvider reducedMotion="always">
    <ul>
      <NeedsYouRow title="Which coupon?" answer={form} done={done} />
    </ul>
  </MotionProvider>
)

describe("NeedsYouRow", () => {
  test("an answered row stays, holds the place of its actions and says what was answered", async () => {
    page = await mount(<Pay />)
    const status = slot("needs-you-row-done")
    expect(status.getAttribute("role")).toBe("status")
    expect(status.textContent).toBe("")
    expect(status.className).not.toContain("empty:hidden")
    expect(slot("needs-you-row-detail").textContent).toBe("Agent·14:12")
    const group = slot("needs-you-row-actions")
    expect(document.getElementById(group.getAttribute("aria-labelledby") ?? "")?.textContent).toBe("Pay?")
    await click(slot("needs-you-action"))
    expect(slot("needs-you-row-done")).toBe(status)
    expect(status.textContent).toBe("Allowed")
    expect(document.activeElement).toBe(status)
    expect(slot("needs-you-row-actions")).toBe(group)
    expect(group.querySelector("button")).not.toBeNull()
    expect(group.className).toContain("invisible")
    expect(group.hasAttribute("inert")).toBe(true)
  })

  test("an answer from elsewhere does not take the focus", async () => {
    page = await mount(beside())
    const search = get<HTMLInputElement>("input")
    search.focus()
    await page.rerender(beside("Allowed"))
    expect(document.activeElement).toBe(search)
  })

  test("a question opens under its row and keeps its place once answered", async () => {
    page = await mount(question())
    const toggle = slot("needs-you-action")
    expect(toggle.textContent).toBe(needsYouRowLabels.answerLabel)
    expect(toggle.getAttribute("aria-expanded")).toBe("false")
    expect(document.querySelector('[data-slot="needs-you-row-answer"]')).toBeNull()
    await click(toggle)
    await settle()
    const answer = slot("needs-you-row-answer")
    expect(toggle.getAttribute("aria-expanded")).toBe("true")
    expect(toggle.getAttribute("aria-controls")).toBe(answer.id)
    await page.rerender(question("Answered: BREAD20"))
    expect(slot("needs-you-row-answer")).toBe(answer)
    expect(answer.className).toContain("invisible")
    expect(answer.hasAttribute("inert")).toBe(true)
  })

  test("the whole request is readable: a title is never cut", async () => {
    const title = "Send this text to a number you do not know. ".repeat(12).trim()
    page = await mount(
      <ul>
        <NeedsYouRow title={title} />
      </ul>,
    )
    expect(slot("needs-you-row-title").textContent).toBe(title)
    expect(slot("needs-you-row-title").className).not.toMatch(/truncate|line-clamp/)
  })
})
