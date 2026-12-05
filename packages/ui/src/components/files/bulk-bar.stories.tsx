import { LookGrid, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { BulkBar } from "./bulk-bar"

const meta = {
  title: "Components/Files/BulkBar",
  component: BulkBar,
  args: { count: 3, onDownload: fn(), onCopy: fn(), onMove: fn(), onDelete: fn(), onClear: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof BulkBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const One: Story = { args: { count: 1 } }

export const Many: Story = { args: { count: 12_480 } }

export const Busy: Story = { args: { busy: true } }

export const DeleteOnly: Story = { args: { onDownload: undefined, onCopy: undefined, onMove: undefined } }

export const NoneSelected: Story = { args: { count: 0 } }

export const Narrowed: Story = {
  render: (args) => (
    <Narrow width={220}>
      <BulkBar {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    countText: (count) => `${count} محدد`,
    labels: { download: "تنزيل", copy: "نسخ إلى…", delete: "حذف", clear: "مسح التحديد", toolbar: "التحديد" },
  },
  render: (args) => (
    <div dir="rtl">
      <BulkBar {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <BulkBar {...args} />
    </LookGrid>
  ),
}
