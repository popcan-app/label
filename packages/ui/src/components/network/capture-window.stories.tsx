import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CaptureWindow } from "./capture-window"

const meta = {
  title: "Components/Network/CaptureWindow",
  component: CaptureWindow,
  args: { capturing: false, elapsedMs: 0, onStart: fn(), onStop: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof CaptureWindow>

export default meta
type Story = StoryObj<typeof meta>

function CaptureDemo() {
  const [capturing, setCapturing] = useState(false)
  return (
    <CaptureWindow
      capturing={capturing}
      elapsedMs={capturing ? 42_000 : 0}
      count={capturing ? 87 : 0}
      maxMs={600_000}
      onStart={() => setCapturing(true)}
      onStop={() => setCapturing(false)}
      onClear={fn()}
    />
  )
}

export const Idle: Story = {}

export const Capturing: Story = { args: { capturing: true, elapsedMs: 65_000, count: 1234, onClear: fn() } }

export const WithLimit: Story = { args: { capturing: true, elapsedMs: 540_000, maxMs: 600_000, count: 9876 } }

export const Stopped: Story = { args: { elapsedMs: 3_723_000, count: 42, onClear: fn() } }

export const Pending: Story = { args: { pending: true } }

export const Disabled: Story = { args: { disabled: true, disabledReason: "Turn on the traffic proxy first" } }

export const Failed: Story = { args: { error: "The proxy stopped answering. Try again in a moment." } }

export const Interactive: Story = { render: () => <CaptureDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <CaptureWindow
        {...args}
        capturing
        elapsedMs={3_723_000}
        count={1_234_567}
        description={text.long}
        error={text.unbroken}
        labels={{ title: text.long }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CaptureWindow
        {...args}
        capturing
        elapsedMs={65_000}
        maxMs={600_000}
        labels={{ title: "التقاط", capturing: "جارٍ الالتقاط", stop: "إيقاف" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CaptureWindow {...args} capturing elapsedMs={65_000} count={12} />
    </LookGrid>
  ),
}
