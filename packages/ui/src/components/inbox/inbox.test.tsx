import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AnsweredBanner } from "./answered-banner"
import { ApprovalCard } from "./approval-card"
import { NotificationDetailHeader } from "./notification-detail-header"
import { NotificationRow } from "./notification-row"
import { OptionPrompt } from "./option-prompt"
import { OwnerPromptCard } from "./owner-prompt-card"
import { ReplyComposer } from "./reply-composer"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const now = Date.UTC(2026, 11, 4, 14, 12, 0)
const hostile = '<img src=x onerror="alert(1)"><script>alert(1)</script>‮evil\u0007'
const options = [
  { value: "a", label: "SPRING24", mono: true },
  { value: "b", label: "Skip this promo" },
]
const actions = [{ id: "track", label: "Track", onSelect: noop }]

function expectInert(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).not.toContain("‮")
  expect(markup).not.toContain("\u0007")
  expect(markup).toContain("&lt;img")
}

describe("NotificationRow", () => {
  test("app rows show the app icon and sender with device", () => {
    const markup = html(<NotificationRow title="Mira" sender="Chatterly" device="Phone" app="Chatterly" />)
    expect(markup).toContain('data-slot="notification-row-icon"')
    expect(markup).toContain(">Chatterly · Phone<")
  })

  test("renders title, time, sender and level pills with slots", () => {
    const markup = html(
      <NotificationRow
        title="Parcel arrives"
        body="Today"
        time="13:40"
        dateTime="2026-12-04T13:40:00Z"
        sender="Parcelo"
        level="urgent"
        levelLabel="Needs approval"
        actions={actions}
        onMute={noop}
      />,
    )
    expect(markup).toContain('data-slot="notification-row"')
    expect(markup).toContain('data-slot="notification-row-sender"')
    expect(markup).toMatch(/data-slot="notification-row-level"[^>]*data-level="urgent"/)
    expect(markup).toContain('<time data-slot="notification-row-time" dateTime="2026-12-04T13:40:00Z"')
    expect(markup).toContain('aria-label="More actions"')
    expect(markup).toContain('aria-haspopup="menu"')
  })

  test("unread carries text, not only a dot", () => {
    const markup = html(<NotificationRow title="A" sender="B" unread />)
    expect(markup).toContain('data-unread="true"')
    expect(markup).toMatch(/class="sr-only">Unread</)
    expect(markup).toContain("font-semibold")
  })

  test("selected state marks the open button current", () => {
    const markup = html(<NotificationRow title="A" sender="B" selected />)
    expect(markup).toContain('data-state="selected"')
    expect(markup).toContain('aria-current="true"')
    expect(html(<NotificationRow title="A" sender="B" />)).not.toContain("aria-current")
  })

  test("long bodies clamp with an expand toggle wired to the body", () => {
    const markup = html(<NotificationRow title="A" sender="B" body={"x".repeat(400)} />)
    expect(markup).toContain('data-clamped="true"')
    expect(markup).toContain("line-clamp-2")
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).toContain(">Show more<")
    const id = /data-slot="notification-row-expand" aria-expanded="false" aria-controls="([^"]+)"/.exec(markup)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`id="${id}" data-slot="notification-row-body"`)
    const open = html(<NotificationRow title="A" sender="B" body={"x".repeat(400)} defaultExpanded />)
    expect(open).not.toContain("line-clamp-2")
    expect(open).toContain(">Show less<")
  })

  test("short bodies and no actions render no toggle and no menu", () => {
    const markup = html(<NotificationRow title="A" sender="B" body="short" />)
    expect(markup).not.toContain("notification-row-expand")
    expect(markup).not.toContain("notification-row-menu")
  })

  test("hostile text stays text", () => {
    expectInert(html(<NotificationRow title={hostile} sender={hostile} body={hostile} />))
  })
})

describe("ReplyComposer", () => {
  test("labels the input and disables send while empty", () => {
    const markup = html(<ReplyComposer label="Reply" onSend={noop} note="Sent from the phone" />)
    expect(markup).toContain('data-slot="reply-composer"')
    expect(markup).toContain('aria-label="Reply"')
    expect(markup).toMatch(/data-slot="reply-composer-send"[^>]*type="submit" disabled=""/)
    expect(markup).toMatch(/aria-describedby="[^"]*-note"/)
  })

  test("enables send with text, shows loading and errors", () => {
    expect(html(<ReplyComposer label="Reply" onSend={noop} defaultValue="hi" />)).not.toMatch(
      /data-slot="reply-composer-send"[^>]*disabled=""/,
    )
    const busy = html(<ReplyComposer label="Reply" onSend={noop} defaultValue="hi" sending />)
    expect(busy).toContain('aria-busy="true"')
    const failed = html(<ReplyComposer label="Reply" onSend={noop} error="Nope" />)
    expect(failed).toContain('aria-invalid="true"')
    expect(failed).toContain('data-slot="reply-composer-error"')
  })

  test("disabled says why", () => {
    const markup = html(<ReplyComposer label="Reply" onSend={noop} disabled disabledReason="Device asleep" />)
    expect(markup).toContain('data-slot="reply-composer-reason"')
    expect(markup).toContain("Device asleep")
    expect(markup).toMatch(/aria-describedby="[^"]*-reason"/)
  })

  test("inline variant: from line, textarea, agent button and small send", () => {
    const markup = html(
      <ReplyComposer
        label="Message"
        onSend={noop}
        variant="inline"
        from="From +1 555 0101"
        onAssist={noop}
        defaultValue="hi"
      />,
    )
    expect(markup).toContain('data-variant="inline"')
    expect(markup).toContain('data-slot="reply-composer-from"')
    expect(markup).toContain("From +1 555 0101")
    expect(markup).toMatch(/<textarea[^>]*data-slot="reply-composer-input"[^>]*rows="1"/)
    expect(markup).toMatch(/aria-describedby="[^"]*-from"/)
    expect(markup).toMatch(/data-slot="reply-composer-assist"[^>]*aria-label="Draft with the agent"/)
    expect(markup).toMatch(/data-slot="reply-composer-send"[^>]*class="[^"]*min-h-6/)
    expect(markup).not.toMatch(/data-slot="reply-composer-send"[^>]*disabled=""/)
  })

  test("inline variant without assist or from renders neither", () => {
    const markup = html(
      <ReplyComposer label="Message" onSend={noop} variant="inline" disabled disabledReason="No SMS" />,
    )
    expect(markup).not.toContain("reply-composer-assist")
    expect(markup).not.toContain("reply-composer-from")
    expect(markup).toMatch(/<textarea[^>]*disabled=""/)
    expect(markup).toContain("No SMS")
  })

  test("inline variant keeps hostile text inert", () => {
    const markup = html(
      <ReplyComposer label="Message" onSend={noop} variant="inline" from={hostile} defaultValue={hostile} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("OptionPrompt", () => {
  test("renders options as radios in a labelled group", () => {
    const markup = html(<OptionPrompt label="Which code?" options={options} onSubmit={noop} />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('aria-label="Which code?"')
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toMatch(/data-slot="option-prompt-submit"[^>]*disabled=""/)
  })

  test("a chosen option enables submit and is checked", () => {
    const markup = html(
      <OptionPrompt label="Q" options={options} onSubmit={noop} defaultChoice={{ kind: "option", value: "b" }} />,
    )
    expect(markup).toContain('aria-checked="true"')
    expect(markup).not.toMatch(/data-slot="option-prompt-submit"[^>]*disabled=""/)
  })

  test("custom answer shows an input and needs text", () => {
    const markup = html(
      <OptionPrompt label="Q" options={options} onSubmit={noop} allowCustom defaultChoice={{ kind: "custom" }} />,
    )
    expect(markup).toContain('data-slot="option-prompt-custom"')
    expect(markup).toContain('aria-label="Other answer"')
    expect(markup).toMatch(/data-slot="option-prompt-submit"[^>]*disabled=""/)
  })

  test("caps the number of options", () => {
    const many = Array.from({ length: 50 }, (_, i) => ({ value: `v${i}`, label: `L${i}` }))
    const markup = html(<OptionPrompt label="Q" options={many} maxOptions={5} onSubmit={noop} />)
    expect(markup.match(/role="radio"/g)?.length).toBe(5)
    expect(markup).toContain('data-slot="option-prompt-hidden"')
    expect(markup).toContain("45 more options are not shown")
    expect(html(<OptionPrompt label="Q" options={options} onSubmit={noop} />)).not.toContain("option-prompt-hidden")
  })

  test("duplicate option values render once", () => {
    const twice = [
      { value: "a", label: "First" },
      { value: "a", label: "Second" },
      { value: "b", label: "Third" },
    ]
    const markup = html(<OptionPrompt label="Q" options={twice} onSubmit={noop} />)
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toContain("First")
    expect(markup).not.toContain("Second")
  })

  test("disabled says why on the submit button", () => {
    const markup = html(<OptionPrompt label="Q" options={options} onSubmit={noop} disabled disabledReason="Expired" />)
    expect(markup).toMatch(/data-slot="option-prompt-submit"[^>]*aria-describedby="[^"]*-reason"/)
    expect(markup).toContain('data-slot="option-prompt-reason"')
  })

  test("instant options answer on click as buttons", () => {
    const markup = html(<OptionPrompt label="Q" variant="instant" options={options} onSubmit={noop} />)
    expect(markup).toContain('data-variant="instant"')
    expect(markup).toMatch(/role="group" data-slot="option-prompt-options" aria-label="Q"/)
    expect(markup).toContain('type="button" data-slot="option-prompt-option"')
    expect(markup).not.toContain("option-prompt-submit")
    expect(markup).not.toContain('role="radio"')
  })

  test("instant options disable with a reason", () => {
    const markup = html(
      <OptionPrompt label="Q" variant="instant" options={options} onSubmit={noop} disabled disabledReason="Expired" />,
    )
    expect(markup).toMatch(/data-slot="option-prompt-option" disabled=""/)
    expect(markup).toContain('data-slot="option-prompt-reason"')
  })

  test("model text in options stays text", () => {
    expectInert(html(<OptionPrompt label="Q" options={[{ value: "x", label: hostile }]} onSubmit={noop} />))
  })
})

describe("ApprovalCard", () => {
  const base = {
    title: "Allow a payment step?",
    requester: "Built-in agent",
    risk: "high" as const,
    riskLabel: "Payment",
    now,
    onAllow: noop,
    onDeny: noop,
  }

  test("open request shows the countdown and enabled actions", () => {
    const markup = html(<ApprovalCard {...base} expiresAt={now + 581_000} device="Daily phone" />)
    expect(markup).toContain('data-slot="approval-card" data-state="open" data-risk="high"')
    expect(markup).toContain('role="timer"')
    expect(markup).toContain("expires in 9:41")
    expect(markup).toMatch(/data-slot="approval-card-risk"[^>]*data-level="high"/)
    expect(markup).not.toMatch(/data-slot="approval-card-allow"[^>]*disabled=""/)
    expect(markup).toMatch(/aria-labelledby="([^"]+)"[\s\S]*id="\1"/)
  })

  test("expired request disables both actions and says why", () => {
    const markup = html(<ApprovalCard {...base} expiresAt={now} />)
    expect(markup).toContain('data-state="expired"')
    expect(markup).toContain(">Expired<")
    expect(markup).toMatch(/data-slot="approval-card-allow"[^>]*disabled=""/)
    expect(markup).toMatch(/data-slot="approval-card-deny"[^>]*disabled=""/)
    expect(markup).toMatch(/data-slot="approval-card-allow"[^>]*aria-describedby="[^"]*-reason"/)
    expect(markup).toContain("This request expired before anyone answered.")
  })

  test("an unreadable expiry is treated as expired", () => {
    expect(html(<ApprovalCard {...base} expiresAt={Number.NaN} />)).toContain('data-state="expired"')
  })

  test("pending allow keeps deny disabled", () => {
    const markup = html(<ApprovalCard {...base} expiresAt={now + 60_000} pending="allow" />)
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toMatch(/data-slot="approval-card-deny"[^>]*disabled=""/)
  })

  test("disabled without expiry says why", () => {
    const markup = html(<ApprovalCard {...base} expiresAt={now + 60_000} disabled disabledReason="Owner only" />)
    expect(markup).toContain('data-state="open"')
    expect(markup).toMatch(/data-slot="approval-card-allow"[^>]*disabled=""/)
    expect(markup).toMatch(/data-slot="approval-card-reason"[^>]*>Owner only</)
  })

  test("model text stays text", () => {
    const markup = html(
      <ApprovalCard
        {...base}
        title={hostile}
        description={hostile}
        requester={hostile}
        task={hostile}
        device={hostile}
        expiresAt={now + 1000}
      />,
    )
    expectInert(markup)
    expect(markup).toMatch(/data-slot="approval-card-device"[\s\S]*?title="&lt;img/)
  })
})

describe("OwnerPromptCard", () => {
  const base = { title: "Which code?", requester: "Claude via MCP", now }

  test("choose renders radio options", () => {
    const markup = html(<OwnerPromptCard {...base} variant="choose" options={options} expiresAt={now + 60_000} />)
    expect(markup).toContain('data-slot="owner-prompt-card" data-variant="choose" data-state="open"')
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain("Expires in 1:00")
  })

  test("confirm renders confirm and cancel", () => {
    const markup = html(<OwnerPromptCard {...base} variant="confirm" confirmLabel="Delete" />)
    expect(markup).toContain('data-slot="owner-prompt-card-confirm"')
    expect(markup).toContain(">Delete<")
    expect(markup).toContain('data-slot="owner-prompt-card-cancel"')
    expect(markup).not.toContain('role="timer"')
  })

  test("input renders a composer", () => {
    const markup = html(<OwnerPromptCard {...base} variant="input" inputLabel="Name" />)
    expect(markup).toContain('data-slot="reply-composer"')
    expect(markup).toContain('aria-label="Name"')
  })

  test("expiry disables every variant with the reason", () => {
    for (const variant of ["choose", "confirm", "input"] as const) {
      const markup = html(<OwnerPromptCard {...base} variant={variant} options={options} expiresAt={now - 1} />)
      expect(markup).toContain('data-state="expired"')
      expect(markup).toContain("This question expired before anyone answered.")
      expect(markup).toContain('disabled=""')
    }
  })

  test("model text stays text", () => {
    expectInert(
      html(
        <OwnerPromptCard
          {...base}
          variant="choose"
          title={hostile}
          description={hostile}
          requester={hostile}
          device={hostile}
          options={[{ value: "x", label: hostile }]}
        />,
      ),
    )
  })
})

describe("AnsweredBanner", () => {
  test("says who answered what and when", () => {
    const markup = html(<AnsweredBanner outcome="answered" who="Alex" verb="chose" answer="SPRING24" at={now} />)
    expect(markup).toContain('role="status"')
    expect(markup).toContain('data-outcome="answered"')
    expect(markup).toContain('<bdi data-slot="answered-banner-who" class="font-semibold">Alex</bdi>')
    expect(markup).toContain('<bdi data-slot="answered-banner-answer" class="font-semibold">SPRING24</bdi>')
    expect(markup).toContain('dateTime="2026-12-04T14:12:00.000Z"')
    expect(markup).toContain(">14:12<")
  })

  test("outcome is shown in words, not only colour", () => {
    expect(html(<AnsweredBanner outcome="denied" who="You" />)).toContain(">denied<")
    expect(html(<AnsweredBanner outcome="expired" />)).toContain(">expired<")
  })

  test("model text stays text", () => {
    expectInert(html(<AnsweredBanner outcome="answered" who={hostile} answer={hostile} />))
  })
})

describe("NotificationDetailHeader", () => {
  test("is a header with the title as a heading, meta and the two actions", () => {
    const markup = html(
      <NotificationDetailHeader
        title="Allow a payment step?"
        meta="Built-in agent · 14:12"
        onMute={noop}
        onDone={noop}
      />,
    )
    expect(markup).toContain('data-slot="notification-detail-header"')
    expect(markup).toMatch(/<h2 dir="auto"[^>]*>Allow a payment step\?<\/h2>/)
    expect(markup).toContain("Built-in agent · 14:12")
    expect(markup).toContain('aria-label="Mute this sender"')
    expect(markup).toContain('aria-label="Mark as done"')
  })

  test("leaves out the actions it has no callback for", () => {
    const markup = html(<NotificationDetailHeader title="Hi" as="h3" onDone={noop} />)
    expect(markup).not.toContain("Mute this sender")
    expect(markup).toContain("<h3")
    expect(html(<NotificationDetailHeader title="Hi" />)).not.toContain("notification-detail-header-actions")
  })

  test("hostile titles stay text", () => {
    const markup = html(<NotificationDetailHeader title={hostile} meta={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
