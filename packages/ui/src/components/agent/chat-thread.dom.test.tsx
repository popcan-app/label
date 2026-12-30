import { click, mount } from "@popcan/storybook-kit/dom"
import { expect, test } from "bun:test"
import { ChatThread, type ChatMessage } from "./chat-thread"

function counted(message: ChatMessage, drawn: string[]): ChatMessage {
  return Object.defineProperty({ ...message }, "role", {
    enumerable: true,
    get: () => {
      drawn.push(message.id)
      return message.role
    },
  })
}

const once = (drawn: readonly string[]) => [...new Set(drawn)]

test("a new piece of an answer draws that row only", async () => {
  const drawn: string[] = []
  const old = [
    counted({ id: "1", role: "you", text: "Hello" }, drawn),
    counted({ id: "2", role: "agent", text: "**Hi**" }, drawn),
  ]
  const writing = (text: string) => counted({ id: "3", role: "agent", text }, drawn)
  const page = await mount(<ChatThread messages={[...old, writing("One")]} onCopyCode={() => undefined} />)
  try {
    expect(once(drawn)).toEqual(["1", "2", "3"])
    drawn.length = 0
    await page.rerender(<ChatThread messages={[...old, writing("One two")]} onCopyCode={() => undefined} typing />)
    expect(once(drawn)).toEqual(["3"])
    expect(page.container.textContent).toContain("One two")
  } finally {
    await page.unmount()
  }
})

test("a row that was not drawn again still copies with the newest callback", async () => {
  const messages: ChatMessage[] = [{ id: "1", role: "agent", text: "```\nls\n```" }]
  const copied: string[] = []
  const page = await mount(<ChatThread messages={messages} onCopyCode={(code) => copied.push(`old ${code}`)} />)
  try {
    await page.rerender(<ChatThread messages={messages} onCopyCode={(code) => copied.push(`new ${code}`)} />)
    await click(page.container.querySelector("button")!)
    expect(copied).toEqual(["new ls"])
  } finally {
    await page.unmount()
  }
})

test("an answer stands under the question it answers", async () => {
  const page = await mount(<ChatThread messages={[{ id: "1", role: "you", text: "Friday", about: "Which day?" }]} />)
  try {
    const message = page.container.querySelector('[data-role="you"]')
    expect(message?.firstElementChild?.textContent).toBe("Which day?")
    expect(message?.textContent).toContain("Friday")
  } finally {
    await page.unmount()
  }
})
