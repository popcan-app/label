import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AliasCard } from "./alias-card"
import { CodeCard } from "./code-card"
import { LineSettings, type LineSettingsValue } from "./line-settings"
import { LineTag } from "./line-tag"
import { MailAccountSettings } from "./mail-account-settings"
import { ParcelCard } from "./parcel-card"
import { SmsThreadList, type SmsThreadSummary } from "./sms-thread-list"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"

const thread = (id: string, patch: Partial<SmsThreadSummary> = {}): SmsThreadSummary => ({
  id,
  contact: `Contact ${id}`,
  number: "+1 555 0100",
  preview: "Hello",
  time: "14:00",
  ...patch,
})

describe("SmsThreadList", () => {
  test("renders threads with unread counts, line tags and selection", () => {
    const markup = html(
      <SmsThreadList
        label="Conversations"
        threads={[thread("a", { unread: 3, line: <LineTag label="US number" /> }), thread("b")]}
        selectedId="b"
      />,
    )
    expect(markup.match(/data-slot="sms-thread-list-item"/g)?.length).toBe(2)
    expect(markup).toContain('<span class="sr-only">3 unread messages</span>')
    expect(markup).toContain('data-slot="line-tag"')
    expect(markup.match(/aria-current="true"/g)?.length).toBe(1)
    expect(markup).toContain('data-unread="true"')
  })

  test("non-finite caps and counts fall back instead of hiding everything", () => {
    const markup = html(
      <SmsThreadList
        label="Conversations"
        threads={[thread("a", { unread: Number.NaN }), thread("b")]}
        maxItems={Number.NaN}
      />,
    )
    expect(markup.match(/data-slot="sms-thread-list-item"/g)?.length).toBe(2)
    expect(markup).not.toContain("NaN")
  })

  test("previews stay plain text and bounded", () => {
    const markup = html(
      <SmsThreadList
        label="Conversations"
        threads={[thread("a", { contact: hostile, preview: `${hostile}‮${"x".repeat(500)}` })]}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("‮")
    expect(markup).not.toContain("x".repeat(400))
  })

  test("caps items and offers paging", () => {
    const many = Array.from({ length: 30 }, (_, index) => thread(String(index)))
    const markup = html(
      <SmsThreadList label="C" threads={many} maxItems={10} hasMore onLoadMore={noop} summary="10 of 30" />,
    )
    expect(markup.match(/data-slot="sms-thread-list-item"/g)?.length).toBe(10)
    expect(markup).toContain("Load more")
    expect(markup).toContain("10 of 30")
  })

  test.each([
    ["loading", 'role="status"'],
    ["error", 'data-slot="load-error"'],
  ] as const)("%s state", (state, marker) => {
    expect(html(<SmsThreadList label="C" threads={[]} state={state} />)).toContain(marker)
  })

  test("empty", () => {
    expect(html(<SmsThreadList label="C" threads={[]} emptyTitle="No messages" />)).toContain("No messages")
  })
})

describe("CodeCard", () => {
  test("shows the code, source, countdown and copy button", () => {
    const markup = html(
      <CodeCard code="482 113" source="Mail from Greenleaf" remainingSeconds={252} totalSeconds={600} onCopy={noop} />,
    )
    expect(markup).toContain('data-slot="code-card"')
    expect(markup).toContain("482 113")
    expect(markup).toContain("Expires in 4:12")
    expect(markup).toContain('role="progressbar"')
    expect(markup).toContain('aria-label="Copy code"')
  })

  test("expired codes cannot be copied", () => {
    const markup = html(<CodeCard code="1" source="s" remainingSeconds={0} onCopy={noop} />)
    expect(markup).toContain('data-expired="true"')
    expect(markup).toContain("Expired")
    expect(markup).toMatch(/disabled=""[^>]*data-slot="copy-button"|data-slot="copy-button"[^>]*disabled=""/)
    expect(markup).not.toContain('role="progressbar"')
  })

  test("hostile codes render as text", () => {
    expect(html(<CodeCard code={hostile} source={hostile} />)).not.toContain("<img")
  })
})

describe("ParcelCard", () => {
  const steps = [
    { id: "a", label: "Label made" },
    { id: "b", label: "In transit" },
    { id: "c", label: "Delivered" },
  ]

  test("marks done and current steps", () => {
    const markup = html(<ParcelCard carrier="Parcelo" trackingId="EX-2041" steps={steps} currentStep={1} eta="Today" />)
    expect(markup.match(/data-done="true"/g)?.length).toBe(1)
    expect(markup).toContain('aria-current="step"')
    expect(markup).toContain('title="EX-2041"')
    expect(markup).toContain('data-tone="warn"')
  })

  test("delivered marks every step done and clamps the index", () => {
    const markup = html(<ParcelCard carrier="P" trackingId="X" steps={steps} currentStep={99} status="delivered" />)
    expect(markup.match(/data-done="true"/g)?.length).toBe(3)
    expect(markup).toContain('data-tone="success"')
  })

  test("hostile tracking ids render as text", () => {
    expect(html(<ParcelCard carrier={hostile} trackingId={hostile} steps={[]} currentStep={0} />)).not.toContain("<img")
  })
})

describe("AliasCard", () => {
  test("renders the address, count, switch and warning", () => {
    const markup = html(
      <AliasCard
        address="shop.k7q2@alias.example"
        purpose="For Shop"
        mails={1}
        enabled={false}
        onEnabledChange={noop}
        onCopy={noop}
        warning="3 unexpected senders"
        onRemove={noop}
      />,
    )
    expect(markup).toContain('data-state="off"')
    expect(markup).toContain('data-warning="true"')
    expect(markup).toContain(">mail<")
    expect(markup).toContain('aria-label="Alias shop.k7q2@alias.example"')
    expect(markup).toContain('aria-label="Copy shop.k7q2@alias.example"')
    expect(markup).toContain('data-slot="more-menu"')
  })

  test("hostile addresses render as text", () => {
    expect(html(<AliasCard address={hostile} mails={2} enabled onEnabledChange={noop} />)).not.toContain("<img")
  })
})

describe("LineSettings", () => {
  const value: LineSettingsValue = { label: "US", forwarding: true, forwardTo: "a", voicemail: true, sms: true }

  test("shows every control for a full line", () => {
    const markup = html(
      <LineSettings
        number="+1 555 0101"
        value={value}
        onChange={noop}
        forwardOptions={[{ value: "a", label: "Phone" }]}
      />,
    )
    expect(markup).toContain('data-slot="line-settings"')
    expect(markup.match(/role="switch"/g)?.length).toBe(3)
    expect(markup).toContain('aria-label="Forward to"')
    expect(markup).toContain('value="US"')
  })

  test("a line without voice or SMS disables those switches and says why", () => {
    const markup = html(
      <LineSettings
        number="+1"
        value={value}
        onChange={noop}
        forwardOptions={[]}
        voiceAvailable={false}
        smsAvailable={false}
        labelError="Give the line a name"
      />,
    )
    expect(markup.match(/role="switch"[^>]*disabled=""/g)?.length).toBe(3)
    expect(markup).toContain("This line has no voice")
    expect(markup).toContain("This line has no SMS")
    expect(markup).not.toContain('aria-label="Forward to"')
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain("Give the line a name")
  })
})

describe("MailAccountSettings", () => {
  test("signature is a plain textarea and aliases list with remove buttons", () => {
    const markup = html(
      <MailAccountSettings
        address="alex@example.com"
        value={{ displayName: "Alex", signature: `<b>${hostile}</b>`, aliases: ["hello@example.com"] }}
        onChange={noop}
      />,
    )
    expect(markup).toContain("<textarea")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<b>")
    expect(markup).toContain('aria-label="Remove hello@example.com"')
    expect(markup).toMatch(/\d+ of 1000/)
  })

  test("says how many aliases are past the limit", () => {
    const markup = html(
      <MailAccountSettings
        address="a@example.com"
        value={{ displayName: "", signature: "", aliases: ["b@example.com", "c@example.com", "d@example.com"] }}
        onChange={noop}
        aliasLimit={1}
      />,
    )
    expect(markup.match(/aria-label="Remove /g)?.length).toBe(1)
    expect(markup).toContain("2 more addresses not shown")
  })

  test("without aliases it says so", () => {
    const markup = html(
      <MailAccountSettings
        address="a@example.com"
        value={{ displayName: "", signature: "", aliases: [] }}
        onChange={noop}
      />,
    )
    expect(markup).toContain("Only the main address")
    expect(markup).toContain("0 of 1000")
  })
})
