import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Trash } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { TalkTimeline, type TalkDay } from "./talk-timeline"

const days: TalkDay[] = [
  {
    id: "yesterday",
    label: "Yesterday",
    items: [
      { type: "message", id: "m1", direction: "in", text: "Are you home on Friday?", time: "18:02" },
      { type: "message", id: "m2", direction: "in", text: "I could bring the plants", time: "18:03" },
      { type: "message", id: "m3", direction: "out", text: "Yes, after six", time: "18:20" },
      { type: "call", id: "c1", kind: "in", time: "19:40", seconds: 184 },
    ],
  },
  {
    id: "today",
    label: "Today",
    items: [
      { type: "call", id: "c2", kind: "missed", time: "9:12", fresh: true },
      { type: "call", id: "c3", kind: "voicemail", time: "9:13", seconds: 21, note: "Left on your Home line" },
      {
        type: "message",
        id: "m4",
        direction: "in",
        text: "Greenleaf Market: your code is 000000",
        time: "9:20",
        code: "000000",
      },
      { type: "message", id: "m5", direction: "out", text: "On my way", time: "9:31", state: "sending" },
      { type: "message", id: "m6", direction: "out", text: "Which door?", time: "9:32", state: "failed" },
      { type: "message", id: "m7", direction: "out", text: "The green one", time: "9:33", state: "partial" },
    ],
  },
]

const meta = {
  title: "Components/Comms/TalkTimeline",
  component: TalkTimeline,
  args: {
    days,
    onRetry: fn(),
    onCopyCode: fn(),
    onCall: fn(),
    callMenu: () => [
      { id: "delete", label: "Delete call", icon: <Trash aria-hidden />, tone: "danger", onSelect: fn() },
    ],
    headingAs: "h2",
  },
  decorators: [(Story) => <div className="max-w-180">{Story()}</div>],
} satisfies Meta<typeof TalkTimeline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function CopyDemo() {
  const [copied, setCopied] = useState<string>()
  return <TalkTimeline days={days} headingAs="h2" copiedId={copied} onCopyCode={(id) => setCopied(id)} />
}

export const CopyACode: Story = { render: () => <CopyDemo /> }

export const WithARecording: Story = {
  args: {
    renderCall: (call) =>
      call.kind === "voicemail" ? <p className="text-base">Hi, I am at the door with the plants.</p> : null,
  },
}

export const Earlier: Story = { args: { hasEarlier: true, onLoadEarlier: fn() } }

export const EveryCall: Story = {
  args: {
    days: [
      {
        id: "all",
        label: "Today",
        items: (["in", "out", "missed", "voicemail", "blocked", "failed"] as const).map((kind, index) => ({
          type: "call",
          id: kind,
          kind,
          time: `10:0${index}`,
        })),
      },
    ],
  },
}

export const LongText: Story = {
  args: {
    days: [
      {
        id: "long",
        label: text.long,
        items: [
          { type: "message", id: "a", direction: "in", text: `${text.long} ${text.unbroken}`, time: "10:00" },
          { type: "message", id: "b", direction: "out", text: text.unbroken, time: "10:01", state: "failed" },
          { type: "call", id: "c", kind: "in", time: "10:02", note: text.unbroken, code: text.unbroken },
        ],
      },
    ],
  },
  render: (args) => (
    <Narrow width={320}>
      <TalkTimeline {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = { args: { dir: "rtl" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <TalkTimeline {...args} days={days.slice(1)} />
    </LookGrid>
  ),
}
