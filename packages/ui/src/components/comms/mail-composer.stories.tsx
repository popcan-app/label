import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { MailComposer, type MailDraft } from "./mail-composer"

const reply: MailDraft = {
  to: "jonas@corp.example",
  cc: "",
  subject: "Re: Design review moved to 13:45",
  body: "Thanks, see you then.",
}

const rewrite = (
  <Button variant="ghost" onClick={fn()}>
    <Bot aria-hidden />
    Rewrite with agent
  </Button>
)

const meta = {
  title: "Components/Comms/MailComposer",
  component: MailComposer,
  args: {
    defaultValue: reply,
    from: "alex@corp.example",
    onSend: fn(),
    onDiscard: fn(),
    onAttach: fn(),
    onRemoveAttachment: fn(),
  },
  decorators: [(Story) => <div className="w-xl max-w-full rounded-xl bg-surface p-4">{Story()}</div>],
} satisfies Meta<typeof MailComposer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Reply: Story = {
  args: {
    variant: "reply",
    fromLabel: "Reply from",
    from: "greenleaf.k7q2@alias.example",
    onAttach: undefined,
    extraActions: (
      <Button size="sm" variant="agent" onClick={fn()}>
        <Bot aria-hidden />
        Rewrite with agent
      </Button>
    ),
  },
}

export const Blank: Story = { args: { defaultValue: undefined, showCc: true } }

export const WithAttachments: Story = {
  args: {
    attachments: [
      { id: "a", name: "agenda.pdf", size: 182_000 },
      { id: "b", name: "photo.jpg", size: 3_100_000 },
    ],
  },
}

export const ExtraActions: Story = { args: { extraActions: rewrite } }

export const Sending: Story = { args: { sending: true } }

export const SendError: Story = { args: { error: "The server refused the message. Nothing was sent." } }

export const Disabled: Story = { args: { disabled: true } }

export const InvalidRecipients: Story = {
  args: { defaultValue: { ...reply, to: "jonas@corp.example, not an address", cc: "x@" }, showCc: true },
}

function ControlledDemo() {
  const [draft, setDraft] = useState<MailDraft>(reply)
  return (
    <div className="grid gap-3">
      <MailComposer value={draft} onValueChange={setDraft} onSend={fn()} />
      <p className="text-xs text-muted-foreground tabular-nums">{`${draft.body.length} characters`}</p>
    </div>
  )
}

export const Controlled: Story = { render: () => <ControlledDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <MailComposer
        {...args}
        from={text.unbroken}
        defaultValue={{ to: `${text.unbroken}@example.com`, cc: "", subject: text.long, body: text.long }}
        attachments={[{ id: "u", name: `${text.unbroken}.zip`, size: 9_000_000_000 }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MailComposer
        {...args}
        toLabel="إلى"
        subjectLabel="الموضوع"
        bodyLabel="الرسالة"
        sendLabel="إرسال"
        discardLabel="تجاهل"
        defaultValue={{ to: "layla@example.com", cc: "", subject: "موعد العشاء", body: "نعم، الساعة السابعة." }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <MailComposer {...args} />
    </LookGrid>
  ),
}
