import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { LineTag } from "./line-tag"
import { SmsThreadList, type SmsThreadSummary } from "./sms-thread-list"

const us = <LineTag label="US number" accent="primary" />
const uk = <LineTag label="UK number" accent="danger" />

const threads: SmsThreadSummary[] = [
  {
    id: "t1",
    contact: "Greenleaf",
    number: "+1 555 0150",
    preview: "Your Greenleaf code is 739 204. Don't share it.",
    time: "14:20",
    unread: 1,
    line: us,
    badge: (
      <Tag size="sm" tone="ok">
        Code
      </Tag>
    ),
  },
  {
    id: "t2",
    contact: "Mira Okafor",
    number: "+1 555 0142",
    preview: "Perfect, see you 🙂",
    time: "14:08",
    unread: 3,
    line: us,
  },
  { id: "t3", contact: "Test Shop", number: "+44 7700 900999", preview: "You: thanks", time: "Yesterday", line: uk },
]

const meta = {
  title: "Components/Comms/SmsThreadList",
  component: SmsThreadList,
  args: { label: "Conversations", threads, selectedId: "t2", onSelect: fn() },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof SmsThreadList>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [selected, setSelected] = useState("t1")
  return <SmsThreadList label="Conversations" threads={threads} selectedId={selected} onSelect={setSelected} />
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = { args: { state: "error", error: "The SMS provider did not answer", onRetry: fn() } }

export const Empty: Story = {
  args: { threads: [], emptyTitle: "No messages", emptyDescription: "Nothing on this line yet." },
}

export const ManyItems: Story = {
  args: {
    threads: many(60, (index) => ({
      id: `m${index}`,
      contact: `+1 555 01${String(index).padStart(2, "0")}`,
      preview: `Message number ${index + 1}`,
      time: "09:00",
      unread: index % 5 === 0 ? 120 : 0,
    })),
    maxItems: 30,
    hasMore: true,
    onLoadMore: fn(),
    summary: "30 of 60 conversations",
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <SmsThreadList
        {...args}
        threads={[
          { id: "l", contact: text.unbroken, number: text.unbroken, preview: text.long, time: "Yesterday", unread: 2 },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SmsThreadList
        {...args}
        threads={[{ id: "r", contact: "ميرا", preview: "أراك الليلة", time: "14:08", unread: 1 }]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SmsThreadList {...args} />
    </LookGrid>
  ),
}
