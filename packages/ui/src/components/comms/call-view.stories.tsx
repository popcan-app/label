import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { CallView } from "./call-view"

const line = <Tag size="sm">Home SIP</Tag>

const meta = {
  title: "Components/Comms/CallView",
  component: CallView,
  args: {
    status: "active",
    name: "Mira Okafor",
    number: "+1 555 0142",
    line,
    elapsedSeconds: 83,
    onHangUp: fn(),
    onMutedChange: fn(),
    onSpeakerChange: fn(),
    onHeldChange: fn(),
    onDigit: fn(),
    onAnswer: fn(),
    onDecline: fn(),
    onCall: fn(),
    onDialValueChange: fn(),
  },
  decorators: [(Story) => <div className="w-80 max-w-full rounded-2xl bg-surface shadow-card">{Story()}</div>],
} satisfies Meta<typeof CallView>

export default meta
type Story = StoryObj<typeof meta>

export const Active: Story = {}

export const Muted: Story = { args: { muted: true, speaker: true } }

export const Held: Story = { args: { status: "held" } }

export const AgentOnCall: Story = {
  args: { name: "Unknown caller", number: "+1 555 0193", agentLabel: "Built-in agent is on the call" },
}

export const Ringing: Story = { args: { status: "ringing", elapsedSeconds: 0 } }

export const Connecting: Story = { args: { status: "connecting", elapsedSeconds: 0 } }

export const Ended: Story = { args: { status: "ended" } }

export const Idle: Story = { args: { status: "idle", dialValue: "+1555014" } }

export const IdleEmpty: Story = { args: { status: "idle", dialValue: "" } }

export const NoHandlers: Story = {
  args: {
    onHangUp: undefined,
    onMutedChange: undefined,
    onSpeakerChange: undefined,
    onHeldChange: undefined,
    onDigit: undefined,
  },
}

function DialDemo() {
  const [value, setValue] = useState("")
  const [status, setStatus] = useState<"idle" | "active">("idle")
  const [muted, setMuted] = useState(false)
  return (
    <CallView
      status={status}
      number={value}
      dialValue={value}
      onDialValueChange={setValue}
      onCall={() => setStatus("active")}
      onHangUp={() => setStatus("idle")}
      muted={muted}
      onMutedChange={setMuted}
      onDigit={fn()}
    />
  )
}

export const Interactive: Story = { render: () => <DialDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <CallView {...args} name={text.long} number={text.unbroken} agentLabel={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CallView
        {...args}
        name="ليلى حداد"
        labels={{ active: "مكالمة", mute: "كتم", hold: "انتظار", speaker: "مكبر", keypad: "لوحة", hangUp: "إنهاء" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CallView {...args} />
    </LookGrid>
  ),
}
