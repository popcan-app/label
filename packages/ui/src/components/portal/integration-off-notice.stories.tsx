import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { IntegrationOffNotice } from "./integration-off-notice"

const meta = {
  title: "Components/Portal/IntegrationOffNotice",
  component: IntegrationOffNotice,
  args: {
    title: "The popcan.app link is off",
    description: "Turn it on in Settings to see offers. Popcan sends only the plan you pick.",
    actionLabel: "Open Settings",
    onOpenSettings: fn(),
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof IntegrationOffNotice>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Short: Story = { args: { description: "Off" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <IntegrationOffNotice {...args} title={text.unbroken} description={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <IntegrationOffNotice {...args} title="الرابط متوقف" description="شغّله من الإعدادات" actionLabel="الإعدادات" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <IntegrationOffNotice {...args} />
    </LookGrid>
  ),
}
