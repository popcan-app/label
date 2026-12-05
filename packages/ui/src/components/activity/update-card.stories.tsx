import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { UpdateCard } from "./update-card"

const meta = {
  title: "Components/Activity/UpdateCard",
  component: UpdateCard,
  args: {
    kind: "portal",
    title: "Portal 2.4 is available",
    version: "2.4.0",
    description: "Smoother streams and new looks.",
    changelogHref: "https://popcan.app/changelog",
    onUpdate: fn(),
    onLater: fn(),
    onOpenChange: fn(),
  },
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof UpdateCard>

export default meta
type Story = StoryObj<typeof meta>

export const Portal: Story = {}

export const Notice: Story = {
  args: {
    subtitle: "Smoother streams, new looks",
    version: undefined,
    description: undefined,
    changelogHref: undefined,
    onUpdate: undefined,
    onLater: undefined,
    onDismiss: fn(),
  },
}

export const Dismissible: Story = { args: { subtitle: "Smoother streams, new looks", onDismiss: fn() } }

export const DeviceImage: Story = {
  args: {
    kind: "image",
    title: "Device image 16.2",
    version: "device:16 · sha256:4f2a…91c0",
    description: "Security patch for December. Devices restart one at a time after a backup.",
  },
}

export const Updating: Story = { args: { state: "updating", progress: 42 } }

export const UpdatingIndeterminate: Story = { args: { state: "updating", progress: null } }

export const Failed: Story = { args: { state: "failed", error: "Not enough free space on the server." } }

export const Collapsed: Story = { args: { defaultOpen: false } }

export const Minimal: Story = {
  args: { version: undefined, description: undefined, changelogHref: undefined, onLater: undefined },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <UpdateCard
        {...args}
        title={text.long}
        subtitle={text.unbroken}
        onDismiss={fn()}
        description={`${text.long} ${text.unbroken}`}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <UpdateCard
        {...args}
        title="الإصدار 2.4 متاح"
        description="بث أكثر سلاسة"
        changelogLabel="ما الجديد"
        updateLabel="تحديث"
        laterLabel="لاحقاً"
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <UpdateCard {...args} />
    </LookGrid>
  ),
}
