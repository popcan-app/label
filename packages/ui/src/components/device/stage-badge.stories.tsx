import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { StageBadge } from "./stage-badge"

const meta = {
  title: "Components/Device/StageBadge",
  component: StageBadge,
  args: { driver: "agent", agent: "Errand runner" },
  decorators: [(Story) => <div className="rounded-xl bg-stage p-6">{Story()}</div>],
} satisfies Meta<typeof StageBadge>

export default meta
type Story = StoryObj<typeof meta>

const takeOver = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Take over
  </Button>
)

export const Agent: Story = {}

export const AgentWithTakeOver: Story = { args: { action: takeOver } }

export const AgentWithoutOutline: Story = { args: { outline: false } }

export const AgentWithoutName: Story = { args: { agent: undefined, activity: "is typing" } }

export const You: Story = { args: { driver: "you" } }

export const CustomText: Story = { args: { driver: "you", children: "Shared with the agent" } }

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={200}>
      <Stack>
        <StageBadge {...args} agent={text.long} />
        <StageBadge {...args} agent={text.unbroken} action={takeOver} />
      </Stack>
    </Narrow>
  ),
}

export const HostileName: Story = { args: { agent: "\u202Eevil\u202C <b>bold</b>\u0007" } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StageBadge {...args} agent="مساعد المهام" action={takeOver} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="rounded-xl bg-stage p-3">
        <StageBadge {...args} />
      </div>
    </LookGrid>
  ),
}
