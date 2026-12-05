import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Archive, Reply, Trash } from "lucide-react"
import { fn } from "storybook/test"
import { Button, IconButton } from "../button"
import { MessageView } from "./message-view"

const actions = (
  <>
    <IconButton label="Reply" onClick={fn()}>
      <Reply aria-hidden />
    </IconButton>
    <IconButton label="Archive" onClick={fn()}>
      <Archive aria-hidden />
    </IconButton>
    <IconButton label="Delete" onClick={fn()}>
      <Trash aria-hidden />
    </IconButton>
  </>
)

const notice = (
  <p className="rounded-lg bg-warn-soft px-3 py-2 text-xs text-warn">
    This message also has an HTML version, which is never shown here.
  </p>
)

const body = `Hi Alex,

The room was taken, so we start a bit later: 13:45 instead of 13:30.
Same link as before.

Thanks,
Jonas`

const meta = {
  title: "Components/Comms/MessageView",
  component: MessageView,
  args: {
    subject: "Design review moved to 13:45",
    from: { name: "Jonas Berg", address: "jonas@corp.example" },
    to: [{ name: "Alex", address: "alex@corp.example" }],
    cc: [{ address: "team@corp.example" }],
    time: "11:40",
    body,
    attachments: [
      { id: "a1", name: "agenda.pdf", size: 182_000, type: "PDF" },
      { id: "a2", name: "floor-plan.png", size: 2_400_000, type: "PNG" },
    ],
    onOpenAttachment: fn(),
    actions,
  },
  decorators: [(Story) => <div className="w-xl max-w-full rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof MessageView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithNotice: Story = { args: { notice } }

export const WithFooter: Story = {
  args: {
    footer: (
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" onClick={fn()}>
          Thanks!
        </Button>
        <Button size="sm" onClick={fn()}>
          Can we move it?
        </Button>
      </div>
    ),
  },
}

export const NoAttachments: Story = { args: { attachments: [] } }

export const EmptyBody: Story = { args: { body: "" } }

export const Truncated: Story = { args: { body: `${body}\n\n${text.long}`, maxBodyChars: 120 } }

export const ManyRecipients: Story = {
  args: {
    to: Array.from({ length: 40 }, (_, i) => ({ name: `Person ${i + 1}`, address: `p${i + 1}@example.org` })),
    maxRecipients: 5,
  },
}

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = { args: { state: "error", error: "The message could not be fetched.", onRetry: fn() } }

export const HtmlIsText: Story = {
  args: {
    subject: "<script>alert(1)</script>",
    from: { name: "<img src=x onerror=alert(1)>", address: "promo@deals.example.org" },
    body: "<html><body><h1>Big sale</h1><img src=https://example.test/pixel.gif></body></html>",
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <MessageView
        {...args}
        subject={text.long}
        from={{ name: text.long, address: `${text.unbroken}@example.com` }}
        body={`${text.long}\n${text.unbroken}`}
        attachments={[{ id: "u", name: `${text.unbroken}.pdf`, size: 1024 }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MessageView
        {...args}
        subject="موعد العشاء"
        from={{ name: "ليلى حداد", address: "layla@example.com" }}
        body={"مرحبا،\nهل ما زلنا على موعد الليلة؟"}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <MessageView {...args} />
    </LookGrid>
  ),
}
