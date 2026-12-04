import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { LevelRing } from "./level-ring"

const meta = {
  title: "Components/Engagement/LevelRing",
  component: LevelRing,
  args: { level: 4, value: 140, max: 225, label: "Level 4, 140 of 225 points", caption: "Level" },
} satisfies Meta<typeof LevelRing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <LevelRing {...args} size="sm" caption={undefined} />
      <LevelRing {...args} size="md" />
      <LevelRing {...args} size="lg" />
    </Row>
  ),
}

export const Tones: Story = {
  render: (args) => (
    <Row>
      <LevelRing {...args} tone="primary" />
      <LevelRing {...args} tone="agent" />
      <LevelRing {...args} tone="ok" />
      <LevelRing {...args} tone="brand" />
    </Row>
  ),
}

export const EmptyAndFull: Story = {
  render: (args) => (
    <Row>
      <LevelRing {...args} level={0} value={0} label="Level 0, no points yet" />
      <LevelRing {...args} level={9} value={225} label="Level 9, complete" />
      <LevelRing {...args} level={Number.NaN} value={Number.NaN} max={0} label="No data" />
    </Row>
  ),
}

export const LongCaption: Story = {
  render: (args) => (
    <Narrow width={120}>
      <LevelRing {...args} level={123_456} caption={text.unbroken} size="lg" />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LevelRing {...args} caption="المستوى" label="المستوى 4" size="lg" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LevelRing {...args} size="lg" />
    </LookGrid>
  ),
}
