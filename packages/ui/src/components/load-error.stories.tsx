import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { LoadError } from "./load-error"

const meta = {
  title: "Components/LoadError",
  component: LoadError,
  args: { description: "The device did not answer in time.", onRetry: fn() },
} satisfies Meta<typeof LoadError>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Retrying: Story = { args: { retrying: true } }

export const NoRetry: Story = { args: { onRetry: undefined, title: "This backup is damaged" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <LoadError {...args} title={text.long} description={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LoadError {...args} title="تعذر التحميل" description="لم يستجب الجهاز." retryLabel="أعد المحاولة" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LoadError {...args} />
    </LookGrid>
  ),
}
