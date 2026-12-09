import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { TextDiff } from "./text-diff"

const meta = {
  title: "Components/DataDisplay/TextDiff",
  component: TextDiff,
  args: { before: "The library opens at eight.", after: "The library opens at nine." },
} satisfies Meta<typeof TextDiff>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OnlyAdded: Story = { args: { before: undefined } }

export const OnlyRemoved: Story = { args: { after: undefined } }

export const CustomLabels: Story = { args: { labels: { beforeLabel: "Was:", afterLabel: "Now:" } } }

export const LongText: Story = {
  render: () => (
    <Narrow width={220}>
      <TextDiff before={text.long} after={text.unbroken} />
    </Narrow>
  ),
}

export const Empty: Story = { args: { before: "", after: "" } }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TextDiff {...args} />
    </LookGrid>
  ),
}
