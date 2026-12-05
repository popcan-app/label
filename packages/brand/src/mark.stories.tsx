import type { Meta, StoryObj } from "@storybook/react-vite"
import { PopcanMark } from "./mark"

const meta = {
  title: "Components/Popcan mark",
  component: PopcanMark,
  args: { size: 64 },
} satisfies Meta<typeof PopcanMark>

export default meta

type Story = StoryObj<typeof meta>

export const Plain: Story = {}

export const Tile: Story = { args: { variant: "tile" } }

export const Small: Story = { args: { size: 16 } }

export const Large: Story = { args: { size: 192, variant: "tile" } }

export const InheritsColour: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <PopcanMark {...args} className="text-foreground" />
      <PopcanMark {...args} className="text-muted-foreground" />
      <PopcanMark {...args} className="text-primary" />
      <span className="grid size-24 place-items-center rounded-xl bg-stage text-stage-foreground">
        <PopcanMark {...args} />
      </span>
    </div>
  ),
}

export const Decorative: Story = {
  args: { decorative: true },
  render: (args) => (
    <span className="inline-flex items-center gap-2 text-sm">
      <PopcanMark {...args} size={20} />
      <span>Popcan</span>
    </span>
  ),
}

export const CustomName: Story = { args: { label: "Popcan home" } }
