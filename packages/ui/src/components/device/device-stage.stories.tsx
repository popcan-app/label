import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { DeviceStage } from "./device-stage"
import { StageBadge } from "./stage-badge"
import { StageControls } from "./stage-controls"
import { StageOverlay } from "./stage-overlay"

const meta = {
  title: "Components/Device/DeviceStage",
  component: DeviceStage,
  args: { label: "Phone 6.1″ screen", kind: "phone" },
  decorators: [
    (Story, context) =>
      context.parameters.bare ? Story() : <div className="h-[560px] min-w-0 overflow-hidden rounded-xl">{Story()}</div>,
  ],
} satisfies Meta<typeof DeviceStage>

export default meta
type Story = StoryObj<typeof meta>

const screen = <div className="size-full bg-linear-to-b from-primary/50 via-agent/40 to-brand/40" />
const controls = <StageControls onBack={fn()} onHome={fn()} onRecents={fn()} onSoundChange={fn()} onPower={fn()} />
const rtlControls = <StageControls dir="rtl" onBack={fn()} onHome={fn()} onRecents={fn()} onSoundChange={fn()} />
const takeOver = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Take over
  </Button>
)
const agentBadge = <StageBadge driver="agent" agent="Errand runner" action={takeOver} />
const youBadge = <StageBadge driver="you" />
const asleep = <StageOverlay state="asleep" description="The screen and encoder are off." onWake={fn()} />
const failed = <StageOverlay state="failed" error={text.long} onRetry={fn()} />
const reconnecting = <StageOverlay state="reconnecting" />
const connecting = <StageOverlay state="connecting" />
const longBadge = <StageBadge driver="agent" agent={text.unbroken} action={takeOver} />

export const Phone: Story = {
  args: { controls, badge: youBadge, children: screen },
}

export const Tablet: Story = {
  args: { kind: "tablet", label: "Tablet 11″ screen", controls, children: screen },
}

export const TabletPortrait: Story = {
  args: { kind: "tablet", orientation: "portrait", controls, children: screen },
}

export const PhoneLandscape: Story = {
  args: { orientation: "landscape", controls, children: screen },
}

export const AgentDriving: Story = {
  args: { outline: "agent", badge: agentBadge, controls, children: screen },
}

export const Asleep: Story = {
  args: { overlay: asleep, controls },
}

export const Connecting: Story = {
  args: { overlay: connecting, controls },
}

export const Reconnecting: Story = {
  args: { overlay: reconnecting, controls, children: screen },
}

export const Failed: Story = {
  args: { overlay: failed, controls },
}

export const Empty: Story = {
  args: {},
}

export const NarrowAndLong: Story = {
  render: (args) => (
    <Narrow width={220}>
      <div className="h-[420px]">
        <DeviceStage {...args} />
      </div>
    </Narrow>
  ),
  args: { badge: longBadge, controls, children: screen, label: text.long },
  parameters: { bare: true },
}

export const Quiet: Story = { args: { look: "quiet", children: screen, outline: "agent" } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="size-full">
      <DeviceStage {...args} />
    </div>
  ),
  args: { badge: agentBadge, controls: rtlControls, children: screen },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="h-80">
        <DeviceStage {...args} />
      </div>
    </LookGrid>
  ),
  args: { controls, children: screen },
  parameters: { bare: true },
}
