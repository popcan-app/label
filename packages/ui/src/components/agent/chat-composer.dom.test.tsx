import { click, focused, mount, press, typeInto, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { createRef, useState } from "react"
import { ChatComposer } from "./chat-composer"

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

const input = () => get<HTMLTextAreaElement>("textarea")
const fieldSizing = (own: boolean) =>
  Object.defineProperty(globalThis, "CSS", { configurable: true, value: { supports: () => own } })
const send = () => get<HTMLButtonElement>('[data-slot="chat-composer-send"]')

const stop = () => document.querySelector<HTMLButtonElement>('[data-slot="chat-composer-stop"]')

describe("a borderless composer", () => {
  test("takes text from outside, keeps it editable and sends it with Enter", async () => {
    const onSend = mock((_text: string) => {})
    const field = createRef<HTMLTextAreaElement>()
    function Filled() {
      const [value, setValue] = useState("")
      return (
        <>
          <button
            type="button"
            id="idea"
            onClick={() => {
              setValue("Order the weekly basket")
              field.current?.focus()
            }}
          >
            Idea
          </button>
          <ChatComposer variant="borderless" inputRef={field} value={value} onValueChange={setValue} onSend={onSend} />
        </>
      )
    }
    page = await mount(<Filled />)
    expect(send().disabled).toBe(true)
    await click(get("#idea"))
    expect(focused()).toBe(input())
    expect(input().value).toBe("Order the weekly basket")
    expect(send().disabled).toBe(false)
    await typeInto(input(), "Order the weekly basket and milk")
    await press("Enter", { shiftKey: true }, input())
    await press("Enter", { isComposing: true }, input())
    expect(onSend).not.toHaveBeenCalled()
    await press("Enter", {}, input())
    expect(onSend.mock.calls).toEqual([["Order the weekly basket and milk"]])
    expect(input().value).toBe("")
  })

  test("grows with its text where the browser does not do it", async () => {
    const css = Object.getOwnPropertyDescriptor(globalThis, "CSS")
    const height = Object.getOwnPropertyDescriptor(Element.prototype, "scrollHeight")
    Object.defineProperty(Element.prototype, "scrollHeight", {
      configurable: true,
      get(this: HTMLTextAreaElement) {
        return 20 * (this.value ?? "").split("\n").length
      },
    })
    try {
      fieldSizing(false)
      page = await mount(<ChatComposer variant="borderless" value={"One"} onSend={() => {}} />)
      expect(input().style.height).toBe("20px")
      await page.rerender(<ChatComposer variant="borderless" value={"One\nTwo\nThree"} onSend={() => {}} />)
      expect(input().style.height).toBe("60px")
      await page.rerender(<ChatComposer variant="borderless" value="" onSend={() => {}} />)
      expect(input().style.height).toBe("20px")
      await page.unmount()
      page = await mount(<ChatComposer value={"One\nTwo"} onSend={() => {}} />)
      expect(input().style.height).toBe("")
      await page.unmount()
      fieldSizing(true)
      page = await mount(<ChatComposer variant="borderless" value={"One\nTwo"} onSend={() => {}} />)
      expect(input().style.height).toBe("")
    } finally {
      if (css) Object.defineProperty(globalThis, "CSS", css)
      if (height) Object.defineProperty(Element.prototype, "scrollHeight", height)
    }
  })

  test("only the borderless one sends with the neutral button", async () => {
    page = await mount(<ChatComposer variant="borderless" onSend={() => {}} />)
    expect(send().dataset.variant).toBe("neutral")
    await page.rerender(<ChatComposer onSend={() => {}} />)
    expect(send().dataset.variant).toBe("agent")
  })
})

describe("a composer while the agent works", () => {
  test("has only Stop, and Enter sends nothing", async () => {
    const onSend = mock((_text: string) => {})
    page = await mount(<ChatComposer running defaultValue="And milk" onStop={() => {}} onSend={onSend} />)
    expect(stop()).not.toBeNull()
    expect(document.querySelector('[data-slot="chat-composer-send"]')).toBeNull()
    await press("Enter", {}, input())
    expect(onSend).not.toHaveBeenCalled()
  })

  test("has Stop and Send where the next message may wait", async () => {
    const onSend = mock((_text: string) => {})
    const onStop = mock(() => {})
    page = await mount(<ChatComposer running sendWhileRunning onStop={onStop} onSend={onSend} />)
    expect(send().disabled).toBe(true)
    await typeInto(input(), "And milk")
    await click(send())
    expect(onSend.mock.calls).toEqual([["And milk"]])
    await click(stop()!)
    expect(onStop).toHaveBeenCalledTimes(1)
  })
})
