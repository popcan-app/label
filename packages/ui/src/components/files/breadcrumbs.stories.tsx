import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Breadcrumbs } from "./breadcrumbs"

const path = (...labels: string[]) => labels.map((label, index) => ({ id: `${index}`, label }))

const meta = {
  title: "Components/Files/Breadcrumbs",
  component: Breadcrumbs,
  args: { segments: path("Shared folder", "Documents"), onNavigate: fn() },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Root: Story = { args: { segments: path("Shared folder") } }

export const Deep: Story = { args: { segments: path("Pixel-ish 6.1″", "Pictures", "Screenshots", "2026", "December") } }

export const LongNames: Story = {
  args: { segments: path(text.long, text.unbroken) },
  render: (args) => (
    <Narrow width={240}>
      <Breadcrumbs {...args} />
    </Narrow>
  ),
}

export const Empty: Story = { args: { segments: [] } }

export const RightToLeft: Story = {
  args: { segments: path("المجلد المشترك", "المستندات") },
  render: (args) => (
    <div dir="rtl">
      <Breadcrumbs {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Breadcrumbs {...args} />
    </LookGrid>
  ),
}
