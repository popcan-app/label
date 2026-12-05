import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { MessageList } from "./message-list"
import type { MailMessageSummary } from "./message-list"

const aliasTag = (
  <Tag size="sm" tone="agent">
    Via alias
  </Tag>
)
const codeTag = (
  <Tag size="sm" tone="ok">
    Code
  </Tag>
)

const messages: MailMessageSummary[] = [
  {
    id: "m1",
    from: "Greenleaf Market",
    fromAddress: "no-reply@shop.example.com",
    subject: "Your sign-in code",
    preview: "Use 482 113 to sign in. It expires in 10 minutes.",
    time: "14:22",
    unread: true,
    accent: "primary",
    badge: codeTag,
  },
  {
    id: "m2",
    from: "Parcelo",
    subject: "EX-2041 is out for delivery",
    preview: "Your parcel arrives today between 16:00 and 18:00.",
    time: "13:05",
    unread: true,
    accent: "primary",
    attachments: 1,
    badge: aliasTag,
  },
  {
    id: "m3",
    from: "Jonas Berg",
    subject: "Design review moved to 13:45",
    preview: "Hi Alex, the room was taken, so we start a bit later. Same link.",
    time: "11:40",
    accent: "ok",
    attachments: 3,
  },
  {
    id: "m4",
    from: "Café Example",
    subject: "Table for 2 confirmed",
    preview: "See you tonight at 19:00. Reply to this email to change the booking.",
    time: "Yesterday",
  },
]

const meta = {
  title: "Components/Comms/MessageList",
  component: MessageList,
  args: { label: "Messages", messages, selectedId: "m2", onSelect: fn() },
  decorators: [(Story) => <div className="w-96 max-w-full rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof MessageList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Conversations: Story = {
  args: {
    leading: "avatar",
    showSubject: false,
    selectedId: "t2",
    messages: [
      {
        id: "t1",
        from: "Greenleaf",
        fromAddress: "+1 555 0150",
        subject: "",
        preview: "Your Greenleaf code is 739 204. Don't share it.",
        time: "14:20",
        unread: true,
        badge: codeTag,
      },
      {
        id: "t2",
        from: "Mira Okafor",
        fromAddress: "+1 555 0142",
        subject: "",
        preview: "Perfect, see you",
        time: "14:08",
      },
      { id: "t3", from: "+1 555 0188", subject: "", preview: "Your account is locked!", time: "10:02" },
    ],
  },
}

export const Paging: Story = {
  args: { hasMore: true, onLoadMore: fn(), summary: "4 of 1,204" },
}

export const LoadingMore: Story = {
  args: { hasMore: true, onLoadMore: fn(), loadingMore: true, summary: "4 of 1,204" },
}

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = {
  args: { state: "error", error: "The mailbox did not answer.", onRetry: fn() },
}

export const Empty: Story = {
  args: { messages: [], emptyTitle: "No messages", emptyDescription: "Mail sent to this mailbox shows up here." },
}

export const NoSubjectOrPreview: Story = {
  args: { messages: [{ id: "x", from: "unknown@example.net", subject: "", time: "09:00" }] },
}

export const Many: Story = {
  args: {
    maxItems: 50,
    hasMore: true,
    onLoadMore: fn(),
    summary: "50 of 500",
    messages: many(500, (i) => ({
      id: `n${i}`,
      from: `Sender ${i + 1}`,
      subject: `Weekly update ${i + 1}`,
      preview: "Short summary of the week.",
      time: "Mon",
      unread: i % 3 === 0,
    })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <MessageList
        {...args}
        messages={[
          {
            id: "l",
            from: text.unbroken,
            subject: text.long,
            preview: `${text.long}. ${text.long}. ${text.unbroken}`,
            time: "Yesterday",
            unread: true,
            attachments: 12,
          },
        ]}
      />
    </Narrow>
  ),
}

export const HostileText: Story = {
  args: {
    messages: [
      {
        id: "h",
        from: "<img src=x onerror=alert(1)>",
        subject: "‮gnp.exe <script>alert(1)</script>",
        preview: "<b>not bold</b>\u0000\u0007 control characters stripped",
        time: "10:00",
        unread: true,
      },
    ],
  },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MessageList
        {...args}
        selectedId="r"
        messages={[
          {
            id: "r",
            from: "ليلى حداد",
            subject: "موعد العشاء",
            preview: "هل ما زلنا على موعد الليلة؟",
            time: "14:05",
            unread: true,
          },
          { id: "r2", from: "Parcelo", subject: "EX-2041", preview: "Arrives today", time: "13:05", attachments: 2 },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <MessageList {...args} />
    </LookGrid>
  ),
}
