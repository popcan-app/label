import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, KeyRound } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { MessageThread, type ThreadMessage } from "./message-thread"

const sms: ThreadMessage[] = [
  { id: "1", direction: "in", text: "Are we still on for dinner tonight?", time: "14:05" },
  { id: "2", direction: "out", text: "Yes! 19:00 at Café Example.", time: "14:07" },
  { id: "3", direction: "in", text: "Perfect, see you 🙂", time: "14:08" },
]

const codeCard = (
  <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-2xl bg-ok-soft px-3.5 py-3">
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg-plus text-ok [&_svg]:size-4">
      <KeyRound />
    </span>
    <span className="grid min-w-0 flex-1 text-xs text-muted-foreground">
      <b className="font-mono text-sm text-foreground tabular-nums">739 204</b>
      One-time code
    </span>
    <Button size="sm" onClick={fn()}>
      Copy
    </Button>
  </div>
)

const agentNote = (line: string) => (
  <>
    <Bot aria-hidden />
    <span className="min-w-0" dir="auto">
      {line}
    </span>
  </>
)

const meta = {
  title: "Components/Comms/MessageThread",
  component: MessageThread,
  args: { label: "Conversation with Mira Okafor", messages: sms },
  decorators: [(Story) => <div className="w-120 max-w-full">{Story()}</div>],
} satisfies Meta<typeof MessageThread>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CodeAndAgent: Story = {
  args: {
    messages: [
      {
        id: "c",
        direction: "in",
        text: "Your Greenleaf code is 739 204. Don't share it.",
        time: "14:20",
        attachment: codeCard,
        note: agentNote("Built-in agent used it · 14:20"),
      },
      {
        id: "o",
        direction: "out",
        text: "1",
        time: "14:22",
        note: agentNote("Built-in agent replied, as your rule says"),
      },
    ],
  },
}

export const WithSenders: Story = {
  args: {
    messages: [
      { id: "a", direction: "in", sender: "Mira", text: "Hey! Long time no see" },
      { id: "b", direction: "out", sender: "You", text: "Let's fix that this week" },
      {
        id: "c",
        direction: "in",
        sender: "Mira",
        text: "Are we still on for dinner tonight? I booked a table for 19:00 🙂",
      },
      { id: "d", direction: "out", sender: "You · via Popcan", text: "See you there" },
    ],
  },
}

export const Empty: Story = { args: { messages: [], empty: "No messages on this line yet." } }

export const ManyWithEarlier: Story = {
  args: {
    messages: many(60, (index) => ({
      id: `m${index}`,
      direction: index % 3 === 0 ? "out" : "in",
      text: `Message ${index + 1}`,
      time: `13:${String(index % 60).padStart(2, "0")}`,
    })),
    maxMessages: 40,
    hasEarlier: true,
    onLoadEarlier: fn(),
  },
}

export const LoadingEarlier: Story = { args: { hasEarlier: true, onLoadEarlier: fn(), loadingEarlier: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <MessageThread
        {...args}
        messages={[
          { id: "l", direction: "in", sender: text.unbroken, text: text.long, time: "14:05" },
          { id: "u", direction: "out", text: text.unbroken, time: "14:06", note: agentNote(text.long) },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MessageThread
        {...args}
        label="محادثة"
        messages={[
          { id: "1", direction: "in", text: "هل ما زلنا على موعد العشاء؟", time: "14:05" },
          { id: "2", direction: "out", text: "نعم، الساعة السابعة.", time: "14:07" },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <MessageThread {...args} />
    </LookGrid>
  ),
}
