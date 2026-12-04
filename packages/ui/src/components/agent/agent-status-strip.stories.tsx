import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { AgentStatusStrip } from "./agent-status-strip"

const meta = {
  title: "Components/Agent/AgentStatusStrip",
  component: AgentStatusStrip,
  args: {
    enabled: true,
    onEnabledChange: fn(),
    onStop: fn(),
    backend: { label: "Claude", status: "ok", statusLabel: "Signed in" },
    container: { label: "Container", status: "ok", statusLabel: "Running" },
    queue: 2,
    usage: { value: 0.42, max: 2, label: "Spent today", valueText: "$0.42 of $2" },
  },
} satisfies Meta<typeof AgentStatusStrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Running: Story = {
  args: { running: true, container: { label: "Container", status: "busy", statusLabel: "Working" } },
}

export const Stopping: Story = { args: { running: true, stopping: true } }

export const Off: Story = {
  args: {
    enabled: false,
    container: { label: "Container", status: "off", statusLabel: "Stopped" },
    queue: 0,
  },
}

export const SignedOut: Story = {
  args: {
    backend: { label: "Claude", status: "warn", statusLabel: "Sign in again" },
    usage: { value: 2, max: 2, label: "Spent today", valueText: "$2 of $2" },
  },
}

export const ContainerError: Story = {
  args: { container: { label: "Container", status: "error", statusLabel: "Crashed" }, toggleDisabled: true },
}

export const Minimal: Story = { args: { backend: undefined, container: undefined, queue: undefined, usage: undefined } }

export const LongText: Story = {
  args: {
    running: true,
    backend: { label: text.unbroken, status: "ok", statusLabel: text.long },
    usage: { value: 1, max: 2, label: text.long, valueText: text.long },
  },
  render: (args) => (
    <Narrow width={260}>
      <AgentStatusStrip {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { enabledLabel: "الوكيل", queueLabel: (count) => `${count} في الانتظار`, running: true },
  render: (args) => (
    <div dir="rtl">
      <AgentStatusStrip {...args} />
    </div>
  ),
}

function ToggleDemo() {
  const [enabled, setEnabled] = useState(true)
  return (
    <AgentStatusStrip
      enabled={enabled}
      onEnabledChange={setEnabled}
      container={{ label: "Container", status: enabled ? "ok" : "off", statusLabel: enabled ? "Running" : "Stopped" }}
    />
  )
}

export const Interactive: Story = { render: () => <ToggleDemo /> }

export const AllLooks: Story = {
  args: { running: true },
  render: (args) => (
    <LookGrid>
      <AgentStatusStrip {...args} />
    </LookGrid>
  ),
}
