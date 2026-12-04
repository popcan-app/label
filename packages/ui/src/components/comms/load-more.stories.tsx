import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { LoadMore } from "./load-more"

const meta = {
  title: "Components/Comms/LoadMore",
  component: LoadMore,
  args: { hasMore: true, onLoadMore: fn(), summary: "50 of 1,204" },
} satisfies Meta<typeof LoadMore>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Loading: Story = { args: { loading: true } }

export const End: Story = { args: { hasMore: false, summary: "All 42 shown" } }

export const ButtonOnly: Story = { args: { summary: undefined } }

export const Nothing: Story = { args: { hasMore: false, summary: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <LoadMore {...args} label={text.long} summary={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LoadMore {...args} label="تحميل المزيد" summary="٥٠ من ١٢٠٤" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LoadMore {...args} />
    </LookGrid>
  ),
}
