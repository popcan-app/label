import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AccountCard,
  accountCardLabels,
  AliasCard,
  aliasCardLabels,
  CallList,
  callListLabels,
  CallView,
  callViewLabels,
  CodeCard,
  codeCardLabels,
  ContactCard,
  contactCardLabels,
  ContactList,
  contactListLabels,
  Dialpad,
  dialpadLabels,
  LineCard,
  lineCardLabels,
  LineSettings,
  lineSettingsLabels,
  LoadMore,
  loadMoreLabels,
  MailAccountSettings,
  mailAccountSettingsLabels,
  MailComposer,
  mailComposerLabels,
  MailFolderList,
  mailFolderListLabels,
  MessageList,
  messageListLabels,
  MessageThread,
  messageThreadLabels,
  MessageView,
  messageViewLabels,
  ParcelCard,
  parcelCardLabels,
  SmsThreadList,
  smsThreadListLabels,
  VoicemailPlayer,
  voicemailPlayerLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  accountCardLabels,
  aliasCardLabels,
  callListLabels,
  callViewLabels,
  codeCardLabels,
  contactCardLabels,
  contactListLabels,
  dialpadLabels,
  lineCardLabels,
  lineSettingsLabels,
  loadMoreLabels,
  mailAccountSettingsLabels,
  mailComposerLabels,
  mailFolderListLabels,
  messageListLabels,
  messageThreadLabels,
  messageViewLabels,
  parcelCardLabels,
  smsThreadListLabels,
  voicemailPlayerLabels,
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

describe("comms labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<AccountCard name="Home" address="me@example.com" onRemove={noop} />)).toContain(
      accountCardLabels.menu("Home"),
    )
    expect(html(<AliasCard address="a@example.com" mails={2} enabled onEnabledChange={noop} />)).toContain(
      aliasCardLabels.enabled("a@example.com"),
    )
    expect(html(<CallList label="C" calls={[]} />)).toContain(callListLabels.emptyTitle)
    expect(html(<CallView status="idle" />)).toContain(callViewLabels.call)
    expect(html(<Dialpad onDigit={noop} />)).toContain(dialpadLabels.label)
    expect(html(<CodeCard code="123456" source="Example" />)).toContain(codeCardLabels.codeLabel)
    expect(html(<ContactCard name="Mira" />)).toContain(contactCardLabels.call)
    expect(html(<ContactList label="C" contacts={[]} />)).toContain(contactListLabels.emptyTitle)
    expect(html(<LineCard number="+1 555 0100" label="Main" enabled onEnabledChange={noop} />)).toContain(
      lineCardLabels.enabled("Main"),
    )
    expect(
      html(
        <LineSettings
          number="+1 555 0100"
          value={{ label: "Main", forwarding: false, forwardTo: "", voicemail: false, sms: false }}
          onChange={noop}
          forwardOptions={[]}
        />,
      ),
    ).toContain(lineSettingsLabels.forwarding)
    expect(html(<LoadMore hasMore onLoadMore={noop} />)).toContain(loadMoreLabels.label)
    expect(
      html(
        <MailAccountSettings
          address="me@example.com"
          value={{ displayName: "", signature: "", aliases: [] }}
          onChange={noop}
        />,
      ),
    ).toContain(mailAccountSettingsLabels.noAliases)
    expect(html(<MailComposer onSend={noop} />)).toContain(mailComposerLabels.sendLabel)
    expect(
      html(
        <MailFolderList label="Folders" groups={[{ id: "g", folders: [{ id: "inbox", name: "Inbox", unread: 3 }] }]} />,
      ),
    ).toContain(mailFolderListLabels.unreadLabel(3))
    expect(html(<MessageList label="M" messages={[]} />)).toContain(messageListLabels.emptyTitle)
    expect(
      html(<MessageThread label="T" messages={[{ id: "1", direction: "out", text: "Hi", time: "now" }]} />),
    ).toContain(messageThreadLabels.outLabel)
    expect(html(<MessageView subject="" from={{ address: "a@example.com" }} time="1" body="Hi" />)).toContain(
      messageViewLabels.noSubjectLabel,
    )
    expect(
      html(<ParcelCard carrier="Example" trackingId="X1" steps={[{ id: "s", label: "Sent" }]} currentStep={0} />),
    ).toContain(parcelCardLabels.stepsLabel)
    expect(html(<SmsThreadList label="S" threads={[]} />)).toContain(smsThreadListLabels.emptyTitle)
    expect(html(<VoicemailPlayer label="V" durationSeconds={5} />)).toContain(voicemailPlayerLabels.playLabel)
  })
})
