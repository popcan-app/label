import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Textarea } from "./textarea"

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  args: { placeholder: "What this device is for", "aria-label": "Notes", onChange: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const States: Story = {
  render: (args) => (
    <Stack>
      <Textarea {...args} defaultValue={"Train 08:12, platform 4.\nHotel check-in after 15:00."} />
      <Textarea {...args} aria-invalid defaultValue="Too short" />
      <Textarea {...args} disabled defaultValue="Read on the device only." />
    </Stack>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <Textarea {...args} defaultValue={`${text.long}\n${text.unbroken}\n${text.long}\n${text.long}`} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Textarea {...args} defaultValue="ملاحظات لعطلة نهاية الأسبوع" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Textarea {...args} />
    </LookGrid>
  ),
}
