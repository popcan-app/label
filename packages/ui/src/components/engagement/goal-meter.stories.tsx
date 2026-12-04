import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { formatMinor } from "./engagement-format"
import { GoalMeter } from "./goal-meter"

const meta = {
  title: "Components/Engagement/GoalMeter",
  component: GoalMeter,
  args: {
    title: "Android 16 tablet image",
    current: 41_200,
    goal: 60_000,
    format: formatMinor,
    meta: "48 supporters · 27 days left",
    reachedText: "Goal reached",
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof GoalMeter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Reached: Story = { args: { current: 64_350, meta: "61 supporters · 3 days left" } }

export const JustStarted: Story = { args: { current: 0, meta: "No supporters yet · 30 days left" } }

export const NoGoal: Story = { args: { goal: 0 } }

export const NoMeta: Story = { args: { meta: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <GoalMeter {...args} title={text.unbroken} meta={text.long} current={123_456_789} goal={987_654_321} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <GoalMeter
        {...args}
        title="صورة الجهاز اللوحي"
        meta="48 داعمًا"
        valueText={(current, goal) => `${current} من ${goal}`}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <GoalMeter {...args} />
    </LookGrid>
  ),
}
