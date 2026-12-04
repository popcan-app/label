import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { StageOverlay } from "./stage-overlay"

const meta = {
  title: "Components/Device/StageOverlay",
  component: StageOverlay,
  args: { state: "asleep", onWake: fn(), onRetry: fn() },
  decorators: [
    (Story, context) =>
      context.parameters.bare ? (
        Story()
      ) : (
        <div className="relative h-96 w-56 overflow-hidden rounded-3xl bg-stage text-stage-foreground">{Story()}</div>
      ),
  ],
} satisfies Meta<typeof StageOverlay>

export default meta
type Story = StoryObj<typeof meta>

export const Asleep: Story = { args: { description: "The screen and encoder are off." } }

export const Waking: Story = { args: { state: "waking" } }

export const Sleeping: Story = { args: { state: "sleeping" } }

export const Connecting: Story = { args: { state: "connecting" } }

export const Reconnecting: Story = { args: { state: "reconnecting" } }

export const Failed: Story = { args: { state: "failed", error: "The container exited with code 137." } }

export const Retrying: Story = { args: { state: "failed", error: "The container exited.", retrying: true } }

export const FailedWithoutRetry: Story = { args: { state: "failed", onRetry: undefined } }

export const AsleepWithoutWake: Story = { args: { onWake: undefined } }

export const Live: Story = { args: { state: "live" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={160}>
      <div className="relative h-80 bg-stage text-stage-foreground">
        <StageOverlay {...args} />
      </div>
    </Narrow>
  ),
  args: { state: "failed", title: text.long, error: text.unbroken },
  parameters: { bare: true },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="relative size-full">
      <StageOverlay {...args} />
    </div>
  ),
  args: { title: "نائم", description: "الشاشة مطفأة", wakeLabel: "إيقاظ" },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="relative h-64 overflow-hidden rounded-2xl bg-stage text-stage-foreground">
        <StageOverlay {...args} />
      </div>
    </LookGrid>
  ),
  parameters: { bare: true },
}
