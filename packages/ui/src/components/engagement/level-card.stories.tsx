import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Tag } from "../tag"
import { LevelCard } from "./level-card"

const meta = {
  title: "Components/Engagement/LevelCard",
  component: LevelCard,
  args: {
    level: 4,
    title: "Tinkerer",
    points: 320,
    nextLevelPoints: 500,
    description: "Points come from what you do with your devices; nothing here is for sale.",
  },
} satisfies Meta<typeof LevelCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Start: Story = { args: { level: 0, title: "Newcomer", points: 0, nextLevelPoints: 100 } }

export const NoTitle: Story = { args: { title: "", description: undefined } }

export const WithAside: Story = {
  render: (args) => (
    <LevelCard {...args}>
      <Tag tone="agent">Just unlocked</Tag>
    </LevelCard>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <LevelCard {...args} title={text.unbroken} description={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LevelCard {...args} title="مُصلِح" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LevelCard {...args} />
    </LookGrid>
  ),
}
