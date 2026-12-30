import { click, focused, mount, press, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, expect, mock, test } from "bun:test"
import { act } from "react"
import { ChoiceRows } from "./choice-rows"
import { Field } from "./field"

let page: Mounted | undefined

afterEach(async () => {
  await page?.unmount()
  page = undefined
  document.body.replaceChildren()
})

const options = [
  { value: "a", label: "Tomorrow", note: "Free, you are at home by then", mark: "The agent's choice" },
  { value: "b", label: "Friday" },
  { value: "c", label: "Something else" },
]
const rows = () => [...document.querySelectorAll<HTMLElement>('[data-slot="choice-row"]')]
const focus = (row: HTMLElement) => act(async () => row.focus())
const words = (ids: string | null) => (ids ?? "").split(" ").map((id) => document.getElementById(id)?.textContent)

test("arrows move and do not choose; a press and a click do", async () => {
  const onPick = mock((_value: string) => {})
  page = await mount(<ChoiceRows aria-label="When?" options={options} values={[]} onPick={onPick} />)
  expect(document.querySelector("[role=radiogroup]")?.getAttribute("aria-label")).toBe("When?")
  expect(rows().map((r) => r.tabIndex)).toEqual([0, -1, -1])
  await focus(rows()[0]!)
  await press("ArrowDown", {}, rows()[0])
  expect(focused()).toBe(rows()[1]!)
  await press("End", {}, rows()[1])
  await press("ArrowDown", {}, rows()[2])
  expect(focused()).toBe(rows()[0]!)
  expect(onPick).not.toHaveBeenCalled()
  await click(rows()[1]!)
  expect(onPick.mock.calls).toEqual([["b"]])
})

test("a row is named by its label and described by its mark and note", async () => {
  page = await mount(<ChoiceRows aria-label="When?" options={options} values={["a"]} onPick={() => {}} />)
  const [first, second] = rows()
  expect(words(first!.getAttribute("aria-labelledby"))).toEqual(["Tomorrow"])
  expect(words(first!.getAttribute("aria-describedby"))).toEqual([
    "The agent's choice",
    "Free, you are at home by then",
  ])
  expect(first!.getAttribute("aria-checked")).toBe("true")
  expect(second!.hasAttribute("aria-describedby")).toBe(false)
})

test("several are boxes, each with its own stop, and take their name and error from the field", async () => {
  page = await mount(
    <Field label="Which colours?" error="Fill this in">
      <ChoiceRows several options={options} values={["a", "b"]} onPick={() => {}} />
    </Field>,
  )
  const group = document.querySelector("[role=group]")!
  expect(words(group.getAttribute("aria-labelledby"))).toEqual(["Which colours?"])
  expect(words(group.getAttribute("aria-describedby"))).toEqual(["Fill this in"])
  expect(rows().map((r) => [r.getAttribute("role"), r.getAttribute("aria-checked"), r.tabIndex])).toEqual([
    ["checkbox", "true", 0],
    ["checkbox", "true", 0],
    ["checkbox", "false", 0],
  ])
})

test("while disabled nothing is chosen and the focus stays", async () => {
  const onPick = mock((_value: string) => {})
  page = await mount(<ChoiceRows aria-label="When?" options={options} values={[]} onPick={onPick} disabled />)
  await focus(rows()[0]!)
  await click(rows()[0]!)
  expect(onPick).not.toHaveBeenCalled()
  expect(focused()).toBe(rows()[0]!)
})
