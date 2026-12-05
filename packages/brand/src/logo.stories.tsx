import type { Meta, StoryObj } from "@storybook/react-vite"
import { PopcanLogo } from "./logo"

const meta = {
  title: "Components/Popcan logo",
  component: PopcanLogo,
  args: { size: 48 },
} satisfies Meta<typeof PopcanLogo>

export default meta

type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const HorizontalTile: Story = { args: { variant: "tile" } }

export const Stacked: Story = { args: { orientation: "stacked", size: 72 } }

export const StackedTile: Story = { args: { orientation: "stacked", variant: "tile", size: 72 } }

export const Small: Story = { args: { size: 20 } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PopcanLogo {...args} />
    </div>
  ),
}

export const Decorative: Story = { args: { decorative: true } }
