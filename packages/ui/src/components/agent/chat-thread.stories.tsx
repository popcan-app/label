import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { MessageSquare } from "lucide-react"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { Chip } from "../tag"
import { ChatThread, type ChatMessage } from "./chat-thread"

const messages: ChatMessage[] = [
  {
    id: "1",
    role: "you",
    text: "Find the cheapest milk this week across Greenleaf and the market app, and add it to my list.",
    time: "14:10",
  },
  {
    id: "2",
    role: "tool",
    tool: { name: "device.launch", status: "ok", summary: "Launched in 1.2 s", args: { app: "com.example.greenleaf" } },
  },
  {
    id: "3",
    role: "tool",
    tool: { name: "ui.findAll", status: "ok", summary: "4 matches", args: { text: "Milk", within: "Offers" } },
  },
  {
    id: "4",
    role: "agent",
    text: "Greenleaf has **1 L milk for €0.99** with the dairy promo (until Sunday).\nThe market app doesn't have a milk offer this week.",
  },
  {
    id: "5",
    role: "tool",
    tool: { name: "notewise.append", status: "ok", summary: "Added", args: { note: "Shopping", line: "Milk 1 L" } },
  },
  {
    id: "6",
    role: "agent",
    text: "Added it to your Shopping note. Want me to activate the dairy promo too?",
    time: "14:11",
  },
]

const meta = {
  title: "Components/Agent/ChatThread",
  component: ChatThread,
  args: { messages, onLoadEarlier: fn() },
  decorators: [(Story) => <div className="flex h-[32rem] max-w-2xl flex-col rounded-xl bg-background">{Story()}</div>],
} satisfies Meta<typeof ChatThread>

export default meta
type Story = StoryObj<typeof meta>

const chatIcon = <MessageSquare />
const empty = <Empty icon={chatIcon} title="No messages yet" description="Ask the agent to do something on a device." />

export const Default: Story = {}

const attached = <Chip>shopping-list.pdf</Chip>

export const WithAFile: Story = {
  args: { messages: [{ id: "1", role: "you", text: "Order what is on this list.", time: "14:09", footer: attached }] },
}

export const AnswerToAQuestion: Story = {
  args: {
    messages: [{ id: "1", role: "you", text: "Friday morning", about: "Which delivery do you want?", time: "14:21" }],
  },
}

export const Typing: Story = { args: { typing: true } }

export const MarkdownReply: Story = {
  args: {
    messages: [
      { id: "1", role: "you", text: "Make me a widget that shows today's weather." },
      {
        id: "2",
        role: "agent",
        text: [
          "Here is a **weather** widget. It reads the forecast every *30 minutes*:",
          "",
          "```tsx",
          "export default defineWidget({",
          '  title: "Weather now",',
          "  render() {",
          "    const { data } = useSource(forecast)",
          '    return <Face big={`${data?.temp ?? 0}°`} label="Now" />',
          "  },",
          "})",
          "```",
          "",
          "- Data comes from [the forecast service](https://api.example.com/docs)",
          "- Tap the widget to open the `forecast` page",
        ].join("\n"),
        time: "09:12",
      },
    ],
    onCopyCode: fn(),
  },
}

export const MarkdownHeadingsAndCopiedCode: Story = {
  args: {
    messages: [
      { id: "1", role: "you", text: "How do I restart the widget?" },
      {
        id: "2",
        role: "agent",
        text: [
          "## Restart",
          "",
          "### From the panel",
          "",
          "Run this once:",
          "",
          "```sh",
          "popcan widgets restart weather",
          "```",
        ].join("\n"),
      },
    ],
    headingAs: "h2",
    onCopyCode: fn(),
    copiedCode: "popcan widgets restart weather",
  },
}

export const PlainText: Story = { args: { markdown: false } }

export const WithNoticesAndErrors: Story = {
  args: {
    messages: [
      ...messages,
      { id: "7", role: "notice", text: "You took over the device" },
      { id: "8", role: "error", text: "The backend stopped answering. Try again in a minute." },
    ],
  },
}

export const RunningTool: Story = {
  args: {
    typing: false,
    messages: [
      ...messages,
      { id: "9", role: "tool", tool: { name: "ui.tap", status: "running", summary: "Tapping Activate" } },
    ],
  },
}

export const ManyAndCapped: Story = {
  args: {
    maxMessages: 40,
    hasEarlier: true,
    messages: many(120, (index): ChatMessage => ({
      id: `m${index}`,
      role: index % 2 === 0 ? "you" : "agent",
      text: `Message ${index + 1}`,
    })),
  },
}

export const LoadingEarlier: Story = { args: { hasEarlier: true, loadingEarlier: true } }

export const NoMessages: Story = { args: { messages: [], empty } }

export const HostileOutput: Story = {
  args: {
    messages: [
      {
        id: "h1",
        role: "agent",
        text: "<img src=x onerror=alert(1)> <script>alert(1)</script>\n[click](javascript:alert(1))",
      },
      { id: "h2", role: "agent", text: "\u202egnp.exe and zero\u200bwidth" },
      { id: "h3", role: "agent", text: "z".repeat(30_000) },
    ],
    maxTextLength: 2000,
  },
}

export const LongText: Story = {
  args: {
    messages: [
      { id: "l1", role: "you", text: text.unbroken },
      { id: "l2", role: "agent", text: `${text.long}\n${text.unbroken}` },
      { id: "l3", role: "tool", tool: { name: text.unbroken, status: "ok", summary: text.long } },
    ],
  },
  render: (args) => (
    <Narrow width={260}>
      <ChatThread {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    messages: [
      { id: "r1", role: "you", text: "ابحث عن أرخص حليب هذا الأسبوع" },
      { id: "r2", role: "agent", text: "وجدت عرضا في Greenleaf بسعر 0.99 يورو." },
    ],
  },
  render: (args) => (
    <div dir="rtl" className="contents">
      <ChatThread {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { messages: messages.slice(0, 4) },
  render: (args) => (
    <LookGrid>
      <ChatThread {...args} />
    </LookGrid>
  ),
}
