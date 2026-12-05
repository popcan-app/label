import type { Meta, StoryObj } from "@storybook/react-vite"
import { PopcanWordmark } from "./wordmark"

const meta = {
  title: "Components/Popcan wordmark",
  component: PopcanWordmark,
  args: { size: 40 },
} satisfies Meta<typeof PopcanWordmark>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { args: { size: 14 } }

export const Large: Story = { args: { size: 96 } }

export const OnSurfaces: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <span className="rounded-xl bg-surface p-4 text-foreground">
        <PopcanWordmark {...args} />
      </span>
      <span className="rounded-xl bg-stage p-4 text-stage-foreground">
        <PopcanWordmark {...args} />
      </span>
      <span className="rounded-xl bg-brand p-4 text-brand-foreground">
        <PopcanWordmark {...args} />
      </span>
    </div>
  ),
}

export const NarrowFrame: Story = {
  render: (args) => (
    <div className="w-24 overflow-hidden border border-dashed">
      <PopcanWordmark {...args} />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="flex items-center gap-2">
      <PopcanWordmark {...args} />
    </div>
  ),
}

export const Decorative: Story = { args: { decorative: true } }
