import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { CallView, Dialpad } from "./call-view"
import { ContactAvatar } from "./contact-avatar"
import { ContactList } from "./contact-list"
import { LoadMore } from "./load-more"
import { MessageThread } from "./message-thread"
const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>"
const count = (markup: string, pattern: RegExp) => markup.match(pattern)?.length ?? 0

describe("ContactAvatar", () => {
  test("is decorative with initials by default and labelled when asked", () => {
    expect(html(<ContactAvatar name="Mira Okafor" />)).toMatch(
      /data-slot="contact-avatar" data-tint="\w+" aria-hidden="true"/,
    )
    expect(html(<ContactAvatar name="Mira Okafor" />)).toContain(">MO<")
    expect(html(<ContactAvatar name="Mira" label="Mira" />)).toContain('role="img" aria-label="Mira"')
    expect(html(<ContactAvatar name="+1 555" />)).toContain("<svg")
  })
})

describe("LoadMore", () => {
  test("renders nothing without a reason", () => {
    expect(html(<LoadMore />)).toBe("")
    expect(html(<LoadMore hasMore />)).toBe("")
  })

  test("shows a button and a polite summary", () => {
    const markup = html(<LoadMore hasMore onLoadMore={noop} summary="5 of 10" />)
    expect(markup).toContain('data-slot="load-more"')
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain("Load more")
  })
})

describe("CallView", () => {
  test("active call shows pressed toggles, timer and hang up", () => {
    const markup = html(
      <CallView
        status="active"
        name="Mira"
        number="+1 555 0142"
        elapsedSeconds={83}
        muted
        onMutedChange={noop}
        onHangUp={noop}
        agentLabel="Agent is on the call"
      />,
    )
    expect(markup).toContain('data-slot="call-view" data-status="active"')
    expect(markup).toContain('aria-pressed="true"')
    expect(markup).toContain('role="timer"')
    expect(markup).toContain(">1:23<")
    expect(markup).toContain('data-slot="call-view-hang-up"')
    expect(markup).toContain('data-slot="call-view-agent"')
    expect(markup).toMatch(/aria-live="polite"[^>]*>On call</)
  })

  test("ringing offers answer and decline, idle offers the dialpad", () => {
    const ringing = html(<CallView status="ringing" name="Mira" onAnswer={noop} onDecline={noop} />)
    expect(ringing).toContain(">Answer")
    expect(ringing).toContain(">Decline")
    expect(ringing).not.toContain('data-slot="dialpad"')
    const idle = html(<CallView status="idle" dialValue="12ab<3" onDialValueChange={noop} onCall={noop} />)
    expect(idle).toContain('data-slot="dialpad"')
    expect(idle).toContain('value="123"')
    expect(idle).toContain('type="tel"')
  })

  test("dialpad keys have digits and letters as names", () => {
    const markup = html(<Dialpad onDigit={noop} />)
    expect(count(markup, /data-slot="dialpad-key"/g)).toBe(12)
    expect(markup).toContain('role="group" aria-label="Keypad"')
    expect(markup).toContain(">ABC<")
  })
})

describe("ContactList", () => {
  test("groups by initial with favourites first", () => {
    const markup = html(
      <ContactList
        label="Contacts"
        selectedId="b"
        onSelect={noop}
        contacts={[
          { id: "b", name: "Bea" },
          { id: "a", name: "Alice", favorite: true },
          { id: "c", name: "Ann" },
          { id: "d", name: "+1 555" },
        ]}
      />,
    )
    expect(markup).toContain('<nav data-slot="contact-list" data-state="ready" aria-label="Contacts"')
    const headings = [...markup.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])
    expect(headings).toEqual(["Favourites", "A", "B", "#"])
    expect(count(markup, /aria-current="true"/g)).toBe(1)
    expect(count(markup, /<ul aria-labelledby="[^"]+"/g)).toBe(4)
  })

  test("states", () => {
    expect(html(<ContactList label="C" contacts={[]} />)).toContain("No contacts")
    expect(html(<ContactList label="C" contacts={[]} state="loading" />)).toContain('role="status"')
  })
})

describe("Hostile text", () => {
  test("is escaped everywhere", () => {
    const markup = html(
      <>
        <ContactList label={hostile} contacts={[{ id: "h", name: hostile, detail: hostile }]} />

        <CallView status="active" name={hostile} number={hostile} agentLabel={hostile} />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("bidi controls are stripped from numbers, addresses and device names", () => {
    const rlo = "\u202e"
    const markup = html(
      <>
        <CallView status="active" name="N" number={`${rlo}+1 555`} />
      </>,
    )
    expect(markup).not.toContain(rlo)
  })
})

const agentNoteNode = <span>Built-in agent replied</span>
const cardNode = <div>card</div>

describe("MessageThread", () => {
  const thread = [
    { id: "1", direction: "in" as const, text: "Are we still on for dinner?", time: "14:05" },
    {
      id: "2",
      direction: "out" as const,
      text: "Yes! 19:00.",
      time: "14:07",
      note: agentNoteNode,
    },
    { id: "3", direction: "in" as const, text: "Code 739 204", sender: "Greenleaf", attachment: cardNode },
  ]

  test("renders in and out bubbles in order as a log", () => {
    const markup = html(<MessageThread label="Conversation" messages={thread} />)
    expect(markup).toMatch(/^<div data-slot="message-thread" role="log" aria-label="Conversation"/)
    expect(count(markup, /data-slot="message-thread-item"/g)).toBe(3)
    expect(markup.match(/data-direction="(in|out)"/g)).toEqual([
      'data-direction="in"',
      'data-direction="out"',
      'data-direction="in"',
    ])
    expect(markup).toContain("bg-primary")
    expect(markup).toContain("rounded-ee-sm-plus")
    expect(markup).toContain("rounded-es-sm-plus")
    expect(markup).toContain('<span class="sr-only">You: </span>')
    expect(markup).toContain('<span class="sr-only">Them: </span>')
    expect(markup).toContain(">14:07</time>")
    expect(markup).toContain('data-slot="message-thread-sender"')
    expect(markup).toContain('data-slot="message-thread-note"')
    expect(markup).toContain('data-slot="message-thread-attachment"')
  })

  test("keeps only the latest messages under the cap", () => {
    const many = Array.from({ length: 900 }, (_, index) => ({
      id: `m${index}`,
      direction: index % 2 ? ("out" as const) : ("in" as const),
      text: `message ${index}`,
    }))
    const capped = html(<MessageThread label="T" messages={many} maxMessages={10} />)
    expect(count(capped, /data-slot="message-thread-item"/g)).toBe(10)
    expect(capped).toContain("message 899")
    expect(capped).not.toContain("message 889<")
    expect(
      count(
        html(<MessageThread label="T" messages={many} maxMessages={Infinity} />),
        /data-slot="message-thread-item"/g,
      ),
    ).toBe(500)
  })

  test("long text is shortened and hidden controls are dropped", () => {
    const markup = html(
      <MessageThread
        label="T"
        maxTextLength={10}
        messages={[{ id: "x", direction: "in", text: "\u202eabcdefghijklmnop" }]}
      />,
    )
    expect(markup).not.toContain("\u202e")
    expect(markup).toContain(">abcdefghij<")
    expect(markup).toContain("… Shortened")
  })

  test("empty state and load earlier", () => {
    const empty = html(<MessageThread label="T" messages={[]} empty="No messages yet" />)
    expect(empty).toContain('data-slot="message-thread-empty"')
    const earlier = html(<MessageThread label="T" messages={thread} hasEarlier onLoadEarlier={noop} />)
    expect(earlier).toContain("Load earlier")
  })

  test("hostile text stays text", () => {
    const markup = html(
      <MessageThread
        label="T"
        messages={[{ id: "h", direction: "out", text: hostile, sender: hostile, time: hostile }]}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
