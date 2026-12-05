import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AnsweredBanner,
  answeredBannerLabels,
  ApprovalCard,
  approvalCardLabels,
  NotificationDetailHeader,
  notificationDetailHeaderLabels,
  NotificationRow,
  notificationRowLabels,
  OptionPrompt,
  optionPromptLabels,
  OwnerPromptCard,
  ownerPromptCardLabels,
  ReplyComposer,
  replyComposerLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  answeredBannerLabels,
  approvalCardLabels,
  notificationDetailHeaderLabels,
  notificationRowLabels,
  optionPromptLabels,
  ownerPromptCardLabels,
  replyComposerLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

describe("inbox labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("answered verbs cover every outcome", () => {
    expect(new Set((["allowed", "denied", "answered", "expired"] as const).map(answeredBannerLabels.verb)).size).toBe(4)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<AnsweredBanner outcome="denied" />)).toContain(answeredBannerLabels.verb("denied"))
    expect(
      html(
        <ApprovalCard
          title="Send a payment"
          requester="Agent"
          expiresAt={60_000}
          now={0}
          onAllow={noop}
          onDeny={noop}
        />,
      ),
    ).toContain(approvalCardLabels.allowLabel)
    expect(html(<NotificationRow title="New message" sender="Mail" unread />)).toContain(
      notificationRowLabels.unreadLabel,
    )
    expect(
      html(<OptionPrompt label="Pick one" options={[{ value: "a", label: "First" }]} onSubmit={noop} />),
    ).toContain(optionPromptLabels.submitLabel)
    expect(
      html(<OwnerPromptCard variant="confirm" title="Go ahead?" requester="Agent" onConfirm={noop} onCancel={noop} />),
    ).toContain(ownerPromptCardLabels.confirmLabel)
    expect(html(<ReplyComposer label="Reply" onSend={noop} />)).toContain(replyComposerLabels.sendLabel)
    const header = html(<NotificationDetailHeader title="Hi" onMute={noop} onDone={noop} />)
    expect(header).toContain(notificationDetailHeaderLabels.muteLabel)
    expect(header).toContain(notificationDetailHeaderLabels.doneLabel)
  })
})
