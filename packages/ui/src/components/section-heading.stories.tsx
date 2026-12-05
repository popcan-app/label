import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Plus } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { SectionHeading } from "./section-heading"

const addButton = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    <Plus aria-hidden />
    Add
  </Button>
)

const meta = {
  title: "Components/SectionHeading",
  component: SectionHeading,
  args: { title: "Needs you", action: addButton },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof SectionHeading>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Title: Story = { args: { variant: "title", as: "h2" } }

export const NoAction: Story = { args: { action: undefined } }

export const TextAction: Story = { args: { action: <span className="tabular-nums">3 of 12</span> } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <SectionHeading {...args} title={text.unbroken} />
      <SectionHeading {...args} variant="title" title={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SectionHeading {...args} title="يحتاجك" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SectionHeading {...args} />
      <SectionHeading {...args} variant="title" />
    </LookGrid>
  ),
}
