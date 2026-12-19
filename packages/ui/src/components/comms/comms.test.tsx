import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ActionTile } from "./action-tile"
import { CallList } from "./call-list"
import { CallView, Dialpad } from "./call-view"
import { ContactAvatar } from "./contact-avatar"
import { ContactCard } from "./contact-card"
import { ContactList } from "./contact-list"
import { LoadMore } from "./load-more"
import { MailComposer, recipientError } from "./mail-composer"
import { capFolders, MailFolderList } from "./mail-folder-list"
import { MessageList } from "./message-list"
import { MessageThread } from "./message-thread"
import { MessageView, uniqueAddresses } from "./message-view"
import { VoicemailPlayer, waveformPath } from "./voicemail-player"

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

describe("MailFolderList", () => {
  const groups = [
    {
      id: "p",
      label: "Personal",
      folders: [
        { id: "inbox", name: "Inbox", kind: "inbox" as const, unread: 4 },
        { id: "sent", name: "Sent", kind: "sent" as const },
      ],
    },
    { id: "o", label: "Old", folders: [{ id: "bad", name: "Inbox", error: "Password rejected" }] },
  ]

  test("marks the selected folder and labels counts and errors", () => {
    const markup = html(<MailFolderList label="Mailboxes" groups={groups} selectedId="inbox" onSelect={noop} />)
    expect(markup).toContain('<nav data-slot="mail-folder-list" aria-label="Mailboxes"')
    expect(count(markup, /aria-current="page"/g)).toBe(1)
    expect(markup).toContain('<span class="sr-only">4 unread</span>')
    expect(markup).toContain('role="img" aria-label="Password rejected"')
    expect(markup).toContain('data-folder-kind="sent"')
  })

  test("renders account dots, tinted icons and plain counts", () => {
    const markup = html(
      <MailFolderList
        label="M"
        groups={[
          {
            id: "g",
            folders: [
              { id: "a", name: "Personal", accent: "ok" as const, unread: 2 },
              { id: "b", name: "Codes", tone: "ok" as const, count: 3 },
            ],
          },
        ]}
      />,
    )
    expect(markup).toContain('data-accent="ok"')
    expect(markup).toContain("bg-ok-soft text-ok")
    expect(markup).toContain('<span class="sr-only">3 messages</span>')
    expect(markup).toContain('<span class="sr-only">2 unread</span>')
  })

  test("caps folders across groups", () => {
    const capped = capFolders(groups, 2)
    expect(capped.map((g) => g.folders.length)).toEqual([2, 0])
    expect(capFolders(groups, Number.NaN).every((g) => g.folders.length === 0)).toBe(true)
  })
})

const messages = [
  { id: "m1", from: "Greenleaf", subject: "Code", preview: "Use 482 113", time: "14:22", unread: true, attachments: 2 },
  { id: "m2", from: "Parcelo", subject: "", time: "13:05" },
]

describe("MessageList", () => {
  test("renders items with unread text, attachments and a current item", () => {
    const markup = html(<MessageList label="Messages" messages={messages} selectedId="m2" onSelect={noop} />)
    expect(markup).toContain('data-slot="message-list" data-state="ready"')
    expect(markup).toContain('<ul aria-label="Messages"')
    expect(count(markup, /data-slot="message-list-item"/g)).toBe(2)
    expect(count(markup, /aria-current="true"/g)).toBe(1)
    expect(markup).toContain('<span class="sr-only">Unread</span>')
    expect(markup).toContain("2 attachments")
    expect(markup).toContain("(no subject)")
    expect(count(markup, /data-slot="mail-account-dot"/g)).toBe(2)
    expect(markup).toContain("opacity-35")
  })

  test("shows avatars and hides the subject line for conversations", () => {
    const markup = html(<MessageList label="M" messages={messages} leading="avatar" showSubject={false} />)
    expect(count(markup, /data-slot="contact-avatar"/g)).toBe(2)
    expect(markup).not.toContain('data-slot="mail-account-dot"')
    expect(markup).not.toContain("(no subject)")
  })

  test("one branch per state", () => {
    expect(html(<MessageList label="M" messages={messages} state="loading" />)).toContain('role="status"')
    expect(html(<MessageList label="M" messages={messages} state="error" onRetry={noop} />)).toContain('role="alert"')
    expect(html(<MessageList label="M" messages={[]} />)).toContain('data-slot="empty"')
  })

  test("caps items and offers more", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ id: `x${i}`, from: "A", subject: "S", time: "1" }))
    const markup = html(<MessageList label="M" messages={many} maxItems={10} hasMore onLoadMore={noop} />)
    expect(count(markup, /data-slot="message-list-item"/g)).toBe(10)
    expect(markup).toContain('data-slot="load-more"')
  })
})

const replyFooter = <i>reply</i>

const view = (body: string) =>
  html(
    <MessageView
      subject="Hello"
      from={{ name: "Jonas", address: "jonas@example.org" }}
      to={[{ address: "a@example.com" }, { address: "b@example.com" }, { address: "c@example.com" }]}
      time="11:40"
      body={body}
      attachments={[{ id: "f", name: "agenda.pdf", size: 2048 }]}
      onOpenAttachment={noop}
      maxRecipients={2}
    />,
  )

describe("MessageView", () => {
  test("renders headers, plain text body and attachments", () => {
    const markup = view("line one\r\nline two")
    expect(markup).toMatch(/<article data-slot="message-view" data-state="ready" aria-labelledby="[^"]+"/)
    expect(markup).toContain("<h2")
    expect(markup).toContain("<dl")
    expect(markup).toContain("and 1 more")
    expect(markup).toContain("whitespace-pre-wrap")
    expect(markup).toContain("line one\nline two")
    expect(markup).toContain('aria-label="Open agenda.pdf"')
    expect(markup).toContain("2 KB")
    expect(markup).not.toContain("message-view-footer")
  })

  test("renders a footer after the body", () => {
    const markup = html(
      <MessageView subject="S" from={{ address: "a@example.com" }} time="1" body="b" footer={replyFooter} />,
    )
    expect(markup).toMatch(/data-slot="message-view-body"[\s\S]*data-slot="message-view-footer"[^>]*><i>reply<\/i>/)
  })

  test("HTML mail is shown as text, never as markup", () => {
    const markup = view(`<html><body>${hostile}</body></html>`)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).not.toContain("<body")
    expect(markup).toContain("&lt;img")
  })

  test("empty, truncated, loading and error", () => {
    expect(view("   ")).toContain("This message has no text.")
    const long = html(
      <MessageView subject="S" from={{ address: "a@example.com" }} time="1" body="abcdef" maxBodyChars={3} />,
    )
    expect(long).toContain('data-slot="message-view-truncated"')
    expect(
      html(<MessageView subject="S" from={{ address: "a@example.com" }} time="1" body="" state="loading" />),
    ).toContain('role="status"')
    expect(
      html(<MessageView subject="S" from={{ address: "a@example.com" }} time="1" body="" state="error" />),
    ).toContain('role="alert"')
  })
})

describe("uniqueAddresses", () => {
  test("drops repeated addresses before capping", () => {
    const list = [
      { address: "a@example.com" },
      { address: "A@example.com" },
      { address: "b@example.com" },
      { address: "c@example.com" },
    ]
    const { shown, hidden } = uniqueAddresses(list, 2)
    expect(shown.map((entry) => entry.address)).toEqual(["a@example.com", "b@example.com"])
    expect(hidden).toBe(1)
    expect(uniqueAddresses([], 5)).toEqual({ shown: [], hidden: 0 })
  })
})

describe("MailComposer", () => {
  const draft = { to: "a@example.com", cc: "", subject: "Hi", body: "Text" }

  test("labels every field and wires the send button", () => {
    const markup = html(<MailComposer defaultValue={draft} onSend={noop} showCc onAttach={noop} onDiscard={noop} />)
    expect(markup).toMatch(/<form data-slot="mail-composer" noValidate=""/i)
    for (const label of ["To", "Cc", "Subject", "Message"]) expect(markup).toContain(`>${label}`)
    expect(count(markup, /<label/g)).toBe(4)
    expect(markup).toContain('type="submit"')
    expect(markup).toContain('aria-label="Attach a file"')
    expect(markup).not.toContain('aria-invalid="true"')
  })

  test("the reply variant keeps only the message", () => {
    const markup = html(<MailComposer variant="reply" from="me@example.com" defaultValue={draft} onSend={noop} />)
    expect(markup).toContain('data-variant="reply"')
    expect(count(markup, /<label/g)).toBe(1)
    expect(markup).toContain("sr-only")
    expect(markup).not.toContain(">Subject")
  })

  test("sending disables fields and marks busy", () => {
    const markup = html(<MailComposer defaultValue={draft} onSend={noop} sending />)
    expect(markup).toContain('aria-busy="true"')
    expect(count(markup, /disabled=""/g)).toBeGreaterThanOrEqual(3)
  })

  test("recipient errors", () => {
    const errorTexts = {
      required: "required",
      invalid: (bad: readonly string[]) => `bad ${bad.join(",")}`,
      tooMany: "many",
    }
    expect(recipientError("", true, 50, errorTexts)).toBe("required")
    expect(recipientError("", false, 50, errorTexts)).toBeUndefined()
    expect(recipientError("a@example.com, nope", true, 50, errorTexts)).toBe("bad nope")
    expect(recipientError("a@example.com,b@example.com", true, 1, errorTexts)).toBe("many")
    expect(recipientError("a@example.com", true, 50, errorTexts)).toBeUndefined()
  })

  test("shows a send error in a live region", () => {
    const markup = html(<MailComposer defaultValue={draft} onSend={noop} error="Refused" />)
    expect(markup).toMatch(/aria-live="polite"><p data-slot="mail-composer-error"/)
  })
})

describe("CallList", () => {
  const calls = [
    { id: "1", name: "Mira", number: "+1 555 0142", direction: "missed" as const, time: "13:58" },
    { id: "2", name: "Café", direction: "outgoing" as const, time: "Mon", durationSeconds: 48, note: "Booked" },
    { id: "3", name: "Spam", direction: "blocked" as const, time: "10:02" },
  ]

  test("direction is an icon plus text", () => {
    const markup = html(<CallList label="Calls" calls={calls} onCallBack={noop} />)
    expect(markup).toContain('data-direction="missed"')
    expect(markup).toContain(">Missed<")
    expect(markup).toContain(">Outgoing · 0:48<")
    expect(markup).toContain(">Blocked<")
    expect(count(markup, /aria-label="Call /g)).toBe(2)
    expect(markup).toContain('data-slot="call-list-note"')
    expect(count(markup, /data-slot="contact-avatar"/g)).toBe(3)
  })

  test("adds the device, opens a row and hides avatars", () => {
    const markup = html(
      <CallList
        label="C"
        showAvatars={false}
        onSelect={noop}
        calls={[{ id: "d", name: "Mira", direction: "incoming", time: "1", durationSeconds: 5, device: "Tablet" }]}
      />,
    )
    expect(markup).toContain(">Incoming · 0:05 · Tablet<")
    expect(markup).toContain('<button type="button" data-slot="call-list-name"')
    expect(markup).not.toContain('data-slot="contact-avatar"')
  })

  test("note as a plain line and the line tag in its own column", () => {
    const markup = html(
      <CallList
        label="C"
        noteVariant="line"
        calls={[{ id: "l", name: "Mira", direction: "incoming", time: "1", note: "Booked", line: <i>US</i> }]}
      />,
    )
    expect(markup).toContain('data-variant="line"')
    expect(markup).not.toContain('data-variant="box"')
    expect(markup.indexOf("<i>US</i>")).toBeLessThan(markup.indexOf("<time"))
  })

  test("states", () => {
    expect(html(<CallList label="C" calls={[]} />)).toContain("No calls")
    expect(html(<CallList label="C" calls={calls} state="loading" />)).toContain('role="status"')
    expect(html(<CallList label="C" calls={calls} state="error" />)).toContain('role="alert"')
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

describe("VoicemailPlayer", () => {
  test("play button, static waveform and duration", () => {
    const markup = html(
      <VoicemailPlayer label="Voicemail" durationSeconds={52} positionSeconds={13} peaks={[1, 0.5]} transcript="Hi" />,
    )
    expect(markup).toContain('role="group" aria-label="Voicemail"')
    expect(markup).toContain('aria-label="Play"')
    expect(markup).toMatch(/<svg data-slot="voicemail-waveform" aria-hidden="true"/)
    expect(markup).toContain("0:13 of 0:52")
    expect(markup).toContain('data-slot="voicemail-transcript"')
    expect(html(<VoicemailPlayer label="V" durationSeconds={5} playing />)).toContain('aria-label="Pause"')
  })

  test("waveform path is bounded", () => {
    expect(waveformPath([1], 0)).toBe("M0 0h2v28h-2z")
    expect(waveformPath([0], 2)).toBe("M6 13.5h2v1h-2z")
    expect(waveformPath([], 0)).toBe("")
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

describe("ContactCard", () => {
  test("phones, emails and devices", () => {
    const markup = html(
      <ContactCard
        name="Jonas Berg"
        phones={[{ label: "Mobile", value: "+44 7700 900123" }]}
        emails={[]}
        devices={[
          { id: "p", name: "Phone", synced: true },
          { id: "t", name: "Tablet", kind: "tablet", synced: false },
        ]}
        onCall={noop}
        onEmail={noop}
        onCopyValue={noop}
        onAddToDevice={noop}
      />,
    )
    expect(markup).toMatch(/<article data-slot="contact-card" aria-labelledby="[^"]+"/)
    expect(markup).toContain('title="No email address"')
    expect(markup).toContain('aria-label="Copy +44 7700 900123"')
    expect(markup).toContain('data-synced=""')
    expect(markup).toContain('aria-label="Add to Tablet"')
    expect(markup).toContain(">On devices<")
    expect(markup).toContain('<span class="sr-only">, No email address</span>')
  })

  test("no device section when nothing is synced and nothing can be added", () => {
    const markup = html(<ContactCard name="N" devices={[{ id: "t", name: "Tablet", synced: false }]} />)
    expect(markup).not.toContain("On devices")
    expect(markup).not.toContain('data-slot="contact-card-device"')
  })
})

describe("Hostile text", () => {
  test("is escaped everywhere", () => {
    const markup = html(
      <>
        <MessageList
          label={hostile}
          messages={[{ id: "h", from: hostile, subject: hostile, preview: hostile, time: hostile }]}
        />
        <MessageView subject={hostile} from={{ name: hostile, address: hostile }} time={hostile} body={hostile} />
        <CallList
          label={hostile}
          calls={[{ id: "h", name: hostile, number: hostile, direction: "incoming", time: "1", note: hostile }]}
        />
        <ContactList label={hostile} contacts={[{ id: "h", name: hostile, detail: hostile }]} />
        <ContactCard
          name={hostile}
          organization={hostile}
          note={hostile}
          phones={[{ label: hostile, value: hostile }]}
        />
        <CallView status="active" name={hostile} number={hostile} agentLabel={hostile} />
        <VoicemailPlayer label={hostile} durationSeconds={1} transcript={hostile} />
        <MailFolderList
          label={hostile}
          groups={[{ id: "g", label: hostile, folders: [{ id: "f", name: hostile, error: hostile }] }]}
        />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("bidi controls are stripped from numbers, addresses and device names", () => {
    const rlo = "\u202e"
    const markup = html(
      <>
        <CallList label="C" calls={[{ id: "n", name: "", number: `${rlo}+1 555`, direction: "incoming", time: "1" }]} />
        <CallView status="active" name="N" number={`${rlo}+1 555`} />
        <MessageView subject="S" from={{ address: `${rlo}a@example.com` }} time="1" body="" />
        <MessageList
          label="M"
          messages={[{ id: "a", from: "A", fromAddress: `${rlo}a@example.com`, subject: "S", time: "1" }]}
        />
        <ContactCard
          name="N"
          phones={[{ label: `${rlo}Mobile`, value: `${rlo}+1 555` }]}
          emails={[{ value: `${rlo}a@example.com` }]}
          devices={[{ id: "d", name: `${rlo}Phone`, synced: true }]}
          onCopyValue={noop}
        />
      </>,
    )
    expect(markup).not.toContain(rlo)
  })

  test("bidi controls are stripped from display text", () => {
    const markup = html(<MessageList label="M" messages={[{ id: "b", from: "‮evil", subject: "⁦s", time: "1" }]} />)
    expect(markup).not.toContain("‮")
    expect(markup).not.toContain("⁦")
  })
})

const tileIcon = <svg />
const agentNoteNode = <span>Built-in agent replied</span>
const cardNode = <div>card</div>

describe("ActionTile", () => {
  test("primary by default, danger on request, icon inside a round well", () => {
    const primary = html(<ActionTile icon={tileIcon} label="Call" onClick={noop} />)
    expect(primary).toContain('data-slot="action-tile"')
    expect(primary).toContain('data-tone="primary"')
    expect(primary).toContain("bg-primary-soft")
    expect(primary).toContain("[&amp;_svg]:size-4")
    const danger = html(<ActionTile icon={tileIcon} label="Uninstall" tone="danger" onClick={noop} />)
    expect(danger).toContain('data-tone="danger"')
    expect(danger).toContain("bg-danger-soft")
    expect(danger).toContain("text-danger")
  })

  test("a reason disables it and is read out", () => {
    const markup = html(<ActionTile icon={tileIcon} label="Call" disabledReason="No phone number" />)
    expect(markup).toMatch(/<button[^>]*disabled=""/)
    expect(markup).toContain('title="No phone number"')
    expect(markup).toContain('<span class="sr-only">, No phone number</span>')
  })

  test("escapes hostile labels", () => {
    const markup = html(<ActionTile icon={tileIcon} label={hostile} disabledReason={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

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
