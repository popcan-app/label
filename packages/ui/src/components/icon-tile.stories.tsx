import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot } from "lucide-react"
import { IconTile, type IconTileTone } from "./icon-tile"

const tones: IconTileTone[] = ["neutral", "primary", "agent", "ok", "warn", "danger", "brand"]
const botIcon = <Bot />

const meta = {
  title: "Components/IconTile",
  component: IconTile,
  args: { icon: botIcon, tone: "agent" },
} satisfies Meta<typeof IconTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Solid: Story = { args: { variant: "solid" } }

export const Labelled: Story = { args: { label: "Built-in agent" } }

export const Tones: Story = {
  render: (args) => (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {tones.map((tone) => (
          <IconTile key={tone} {...args} tone={tone} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tones.map((tone) => (
          <IconTile key={tone} {...args} tone={tone} variant="solid" />
        ))}
      </div>
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <IconTile {...args} size="sm" />
      <IconTile {...args} size="md" />
      <IconTile {...args} size="lg" />
      <IconTile {...args} size="xl" />
    </div>
  ),
}

export const BesideLongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <span className="flex min-w-0 items-center gap-2.5">
        <IconTile {...args} />
        <span className="truncate text-sm" title={text.unbroken}>
          {text.unbroken}
        </span>
      </span>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <span dir="rtl" className="flex items-center gap-2.5">
      <IconTile {...args} />
      <span className="text-sm">الوكيل</span>
    </span>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="flex flex-wrap gap-2">
        {tones.map((tone) => (
          <IconTile key={tone} {...args} tone={tone} />
        ))}
      </div>
    </LookGrid>
  ),
}
