import { LookGrid, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { FileActionsMenu } from "./file-actions-menu"

const meta = {
  title: "Components/Files/FileActionsMenu",
  component: FileActionsMenu,
  args: { entryId: "shopping", name: "shopping-list.md", onAction: fn(), onOpenChange: fn() },
} satisfies Meta<typeof FileActionsMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const Folder: Story = {
  args: {
    entryId: "documents",
    name: "Documents",
    actions: ["open", "rename", "copy", "move", "delete"],
    defaultOpen: true,
  },
}

export const SomeDisabled: Story = {
  args: { defaultOpen: true, disabledActions: ["rename", "move", "delete"] },
}

export const OnlyDelete: Story = { args: { defaultOpen: true, actions: ["delete"] } }

export const NoActions: Story = { args: { actions: [] } }

export const LongName: Story = {
  args: { name: text.long, defaultOpen: true },
  render: (args) => (
    <Row>
      <span className="min-w-0 truncate text-sm" title={text.unbroken}>
        {text.unbroken}
      </span>
      <FileActionsMenu {...args} />
    </Row>
  ),
}

export const RightToLeft: Story = {
  args: {
    name: "قائمة التسوق.md",
    defaultOpen: true,
    labels: {
      open: "فتح",
      download: "تنزيل",
      rename: "إعادة التسمية",
      copy: "نسخ إلى…",
      move: "نقل إلى…",
      delete: "حذف",
      trigger: (name: string) => `المزيد لـ ${name}`,
    },
  },
  render: (args) => (
    <div dir="rtl">
      <FileActionsMenu {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <FileActionsMenu {...args} />
    </LookGrid>
  ),
}
