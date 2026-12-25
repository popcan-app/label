import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { BackendCard } from "./backend-card"
import { canSend, ChatComposer } from "./chat-composer"
import { ChatThread, type ChatMessage } from "./chat-thread"
import { DeviceCode } from "./device-code"
import { ToolCall } from "./tool-call"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>\u202eevil<script>alert(1)</script>"
const emptyNode = <p>Nothing yet</p>
const markdown = "**bold** and [link](javascript:alert(1)) and `code`"

function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).toContain("&lt;img src=x onerror=alert(1)&gt;")
}

describe("ToolCall", () => {
  test("closed: a labelled toggle with status text and no body", () => {
    const markup = html(<ToolCall name="device.launch" status="ok" summary="Launched" args={{ app: "x" }} />)
    expect(markup).toContain('data-slot="tool-call"')
    expect(markup).toContain('data-status="ok"')
    expect(markup).toMatch(
      /<button type="button" data-slot="tool-call-trigger" aria-expanded="false" aria-controls="[^"]+"/,
    )
    expect(markup).toContain('<span class="sr-only">Done</span>')
    expect(markup).not.toContain('data-slot="tool-call-body"')
  })

  test("open: pretty JSON args and result, hostile text escaped", () => {
    const markup = html(
      <ToolCall
        name="ui.findAll"
        status="error"
        args={{ text: hostile }}
        result={'{"matches":4}'}
        error={hostile}
        defaultOpen
        statusLabels={{ error: "Broke" }}
      />,
    )
    expect(markup).toContain('aria-expanded="true"')
    expect(markup).toContain('data-slot="tool-call-body"')
    expect(markup).toContain("&quot;matches&quot;: 4")
    expect(markup).toContain('data-slot="tool-call-error"')
    expect(markup).toContain("Broke")
    expectEscaped(markup)
  })
})

const thread: ChatMessage[] = [
  { id: "1", role: "you", text: "Find milk" },
  { id: "2", role: "tool", tool: { name: "device.launch", status: "ok", summary: "Launched" } },
  { id: "3", role: "agent", text: `${markdown}\nsecond line ${hostile}` },
  { id: "4", role: "notice", text: "Agent paused" },
  { id: "5", role: "error", text: "Backend unreachable" },
]

describe("ChatThread", () => {
  test("what came with a message stands under its text", () => {
    const markup = html(<ChatThread messages={[{ id: "a", role: "you", text: "Look", footer: <i>list.pdf</i> }]} />)
    expect(markup.indexOf("<i>list.pdf</i>")).toBeGreaterThan(markup.indexOf("Look"))
    expect(html(<ChatThread messages={[{ id: "a", role: "you", text: "Look" }]} />)).not.toContain(
      "chat-message-footer",
    )
  })

  test("agent text renders **bold** as strong text, never as markup", () => {
    const markup = html(
      <ChatThread
        messages={[
          { id: "a", role: "agent", text: "Milk for **€0.99** <b>x</b>" },
          { id: "y", role: "you", text: "**not bold**" },
        ]}
      />,
    )
    expect(markup).toContain("<strong>€0.99</strong>")
    expect(markup).toContain("&lt;b&gt;x&lt;/b&gt;")
    expect(markup).toContain("**not bold**")
  })

  test("renders every role inside a labelled log", () => {
    const markup = html(<ChatThread messages={thread} />)
    expect(markup).toContain('role="log" aria-label="Conversation" aria-live="polite"')
    for (const role of ["you", "tool", "agent", "notice", "error"]) expect(markup).toContain(`data-role="${role}"`)
    expect(markup).toContain('data-slot="tool-call"')
  })

  test("agent Markdown keeps only safe links and draws code, never markup", () => {
    const markup = html(<ChatThread messages={thread} />)
    expect(markup).toContain("<strong>bold</strong>")
    expect(markup).toContain('<code data-slot="markdown-code"')
    expect(markup).toContain(" and link and ")
    expect(markup).not.toContain("<b>")
    expect(markup).not.toContain("<a ")
    expect(markup).not.toContain("javascript")
    expectEscaped(markup)
  })

  test("agent Markdown links show the host they lead to", () => {
    const markup = html(
      <ChatThread messages={[{ id: "a", role: "agent", text: "[the shop](https://shop.example/offers)" }]} />,
    )
    expect(markup).toContain('href="https://shop.example/offers"')
    expect(markup).toContain("(shop.example)")
  })

  test("agent fenced code is highlighted in a code block", () => {
    const markup = html(
      <ChatThread messages={[{ id: "a", role: "agent", text: "```ts\nconst a = 1\n```" }]} codeLabel="Snippet" />,
    )
    expect(markup).toContain('data-slot="code-block"')
    expect(markup).toContain('aria-label="Snippet"')
    expect(markup).toContain('data-tone="keyword"')
  })

  test("agent headings follow the page and code blocks take the thread's labels", () => {
    const markup = html(
      <ChatThread
        messages={[{ id: "a", role: "agent", text: "# Plan\n\n### Step\n\n```ts\nconst a = 1\n```" }]}
        headingAs="h2"
        onCopyCode={() => {}}
        copiedCode="const a = 1"
        copyCodeLabel="Take a copy"
        copiedCodeLabel="Taken"
        codeMoreLines={(count) => `${count} hidden`}
      />,
    )
    expect(markup).toContain("<h2")
    expect(markup).toContain("<h3")
    expect(markup).toContain('aria-label="Taken"')
    expect(markup).toContain('data-state="copied"')
    expect(markup).not.toContain('aria-label="Copied"')
  })

  test("without markdown, agent text stays text: only bold is shown, no links, code or injection", () => {
    const markup = html(<ChatThread messages={thread} markdown={false} />)
    expect(markup).toContain('<strong class="font-semibold">bold</strong>')
    expect(markup).toContain(" and [link](javascript:alert(1)) and `code`\nsecond line")
    expect(markup).not.toContain("<b>")
    expect(markup).not.toContain("<a ")
    expect(markup).not.toContain('href="javascript')
    expectEscaped(markup)
  })

  test("caps history and offers earlier messages", () => {
    const many = Array.from({ length: 30 }, (_, index): ChatMessage => ({
      id: `m${index}`,
      role: "you",
      text: `message ${index}`,
    }))
    const markup = html(<ChatThread messages={many} maxMessages={5} onLoadEarlier={noop} />)
    expect(markup.match(/data-slot="chat-message"/g)?.length).toBe(5)
    expect(markup).toContain("message 29")
    expect(markup).not.toContain("message 24<")
    expect(markup).toContain('data-slot="chat-thread-earlier"')
    expect(markup).toContain("Load earlier messages")
  })

  test("no earlier button without a callback", () => {
    const markup = html(<ChatThread messages={thread} hasEarlier />)
    expect(markup).not.toContain('data-slot="chat-thread-earlier"')
  })

  test("shortens giant messages", () => {
    const markup = html(
      <ChatThread messages={[{ id: "g", role: "agent", text: "z".repeat(5000) }]} maxTextLength={100} />,
    )
    expect(markup).toContain('data-slot="chat-message-clipped"')
    expect(markup).not.toContain("z".repeat(101))
  })

  test("empty and typing states", () => {
    expect(html(<ChatThread messages={[]} empty={emptyNode} />)).toContain('data-slot="chat-thread-empty"')
    const typing = html(<ChatThread messages={[]} typing />)
    expect(typing).toContain('data-slot="chat-thread-typing"')
    expect(typing).toContain('role="status"')
    expect(typing).toContain("Thinking")
  })
})

describe("ChatComposer", () => {
  test.each([
    ["hello", {}, true],
    ["   ", {}, false],
    ["", {}, false],
    ["hello", { running: true }, false],
    ["hello", { busy: true }, false],
    ["hello", { disabled: true }, false],
  ])("canSend(%p, %p)", (text, options, expected) => {
    expect(canSend(text, options)).toBe(expected)
  })

  test("idle with text: labelled input and an enabled send button", () => {
    const markup = html(<ChatComposer defaultValue="hi" onSend={noop} onAttach={noop} />)
    expect(markup).toContain('data-slot="chat-composer"')
    expect(markup).toContain('aria-label="Message"')
    expect(markup).toContain('aria-label="Attach a file"')
    expect(markup).toMatch(/data-slot="chat-composer-send"[^>]*type="submit"(?![^>]*disabled="")/)
  })

  test("busy reason disables sending and is linked", () => {
    const markup = html(<ChatComposer defaultValue="hi" onSend={noop} busyReason="The device is asleep" />)
    expect(markup).toContain('data-state="busy"')
    const id = /id="([^"]+)" data-slot="chat-composer-reason"/.exec(markup)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`aria-describedby="${id}"`)
    expect(markup).toMatch(/data-slot="chat-composer-send"[^>]*disabled=""/)
  })

  test("running shows stop instead of send", () => {
    const markup = html(<ChatComposer onSend={noop} onStop={noop} running />)
    expect(markup).toContain('data-slot="chat-composer-stop"')
    expect(markup).not.toContain('data-slot="chat-composer-send"')
  })
})

describe("DeviceCode", () => {
  const base = { userCode: "wdjb-mjht", verificationUrl: "https://login.example.com/device", now: 0 }

  test("waiting: grouped code, link, countdown and live status", () => {
    const markup = html(<DeviceCode {...base} expiresAt={872_000} onCopy={noop} onCancel={noop} />)
    expect(markup).toContain('data-state="waiting"')
    expect(markup).toContain(">WDJB</span>")
    expect(markup).toContain(">MJHT</span>")
    expect(markup).toContain("Sign-in code: WDJB MJHT")
    expect(markup).toContain('href="https://login.example.com/device"')
    expect(markup).toContain('rel="noreferrer noopener"')
    expect(markup).toContain("Expires in 14:32")
    expect(markup).toContain('role="status"')
    expect(markup).toContain('data-slot="copy-button"')
  })

  test("expired: no copy, restart offered", () => {
    const markup = html(<DeviceCode {...base} expiresAt={0} onCopy={noop} onRestart={noop} />)
    expect(markup).toContain('data-state="expired"')
    expect(markup).toContain("The code expired")
    expect(markup).toContain("Get a new code")
    expect(markup).not.toContain('data-slot="copy-button"')
  })

  test("an unsafe verification URL is text, never a link", () => {
    const markup = html(<DeviceCode {...base} verificationUrl="javascript:alert(1)" expiresAt={10_000} />)
    expect(markup).not.toContain("href=")
    expect(markup).toContain("javascript:alert(1)")
  })

  test("a hostile code renders only safe characters", () => {
    const markup = html(<DeviceCode {...base} userCode={hostile} expiresAt={10_000} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("BackendCard", () => {
  test("connected card is a labelled article with status, model and usage", () => {
    const markup = html(
      <BackendCard
        name="Claude"
        via="Subscription sign-in"
        status="connected"
        isDefault
        model="claude-opus-5-5"
        usage={{ value: 3.2, max: 20, label: "This month", valueText: "$3.20 of $20" }}
      />,
    )
    expect(markup).toMatch(/<article data-slot="backend-card" data-status="connected" aria-labelledby="[^"]+"/)
    expect(markup).toContain("Connected")
    expect(markup).toContain("Default")
    expect(markup).toContain('role="meter"')
    expect(markup).toContain("$3.20 of $20")
  })

  test("hostile names are escaped", () => {
    expectEscaped(html(<BackendCard name={hostile} via={hostile} status="error" />))
  })
})
