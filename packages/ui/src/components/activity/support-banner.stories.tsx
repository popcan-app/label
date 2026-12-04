import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { SupportBanner } from "./support-banner"

const meta = {
  title: "Components/Activity/SupportBanner",
  component: SupportBanner,
  args: {
    title: "Support Popcan",
    description: "Free, open and ad-free. Your support pays for test devices and build servers.",
    actionLabel: "Support",
    actionHref: "#support",
    onDismiss: fn(),
    onOpenChange: fn(),
  },
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof SupportBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Collapsed: Story = { args: { defaultOpen: false } }

export const ButtonAction: Story = { args: { actionHref: undefined, onAction: fn() } }

export const TitleOnly: Story = {
  args: { description: undefined, actionLabel: undefined, actionHref: undefined },
}

export const NotDismissible: Story = { args: { onDismiss: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <SupportBanner
        {...args}
        title={text.long}
        description={`${text.long} ${text.unbroken}`}
        actionLabel={text.long}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SupportBanner {...args} title="ادعم Popcan" description="مجاني ومفتوح" actionLabel="ادعم" dismissLabel="إغلاق" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SupportBanner {...args} />
    </LookGrid>
  ),
}
