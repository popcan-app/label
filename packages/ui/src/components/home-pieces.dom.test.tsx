import { click, mount, press, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { ComposerPicker } from "./agent/composer-picker"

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
