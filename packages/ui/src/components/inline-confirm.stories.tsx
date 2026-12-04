import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { InlineConfirm } from "./inline-confirm"

const meta = {
  title: "Components/InlineConfirm",
  component: InlineConfirm,
  args: {
    label: "Delete",
    question: "Delete for good?",
    confirmLabel: "Delete",
    cancelLabel: "Keep",
    onConfirm: fn(),
    onCancel: fn(),
    onOpenChange: fn(),
  },
} satisfies Meta<typeof InlineConfirm>

export default meta
type Story = StoryObj<typeof meta>

const trash = <Trash2 aria-hidden />

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const IconTrigger: Story = { args: { label: "Delete backup", icon: trash } }

export const Primary: Story = {
  args: { tone: "primary", label: "Restore", question: "Replace the device?", confirmLabel: "Restore" },
}

export const Confirming: Story = { args: { confirming: true } }

export const Disabled: Story = { args: { disabled: true, title: "Pinned backups are never deleted" } }

export const LongText: Story = {
  args: { defaultOpen: true, question: text.long, confirmLabel: text.unbroken },
  render: (args) => (
    <Narrow>
      <InlineConfirm {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { defaultOpen: true, label: "حذف", question: "حذف نهائيا؟", confirmLabel: "حذف", cancelLabel: "إبقاء" },
  render: (args) => (
    <div dir="rtl">
      <InlineConfirm {...args} />
    </div>
  ),
}

export const Looks: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <LookGrid>
      <InlineConfirm {...args} />
    </LookGrid>
  ),
}

const backups = many(8, (index) => ({ id: `backup-${index}`, name: `Before update ${index + 1}` }))

function TableDemo() {
  const [rows, setRows] = useState(backups)
  return (
    <table className="w-full max-w-lg text-sm">
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="border-b border-border">
            <td className="max-w-0 truncate py-1.5 pe-2" title={row.name}>
              {row.name}
            </td>
            <td className="w-px py-1.5 text-end whitespace-nowrap">
              <InlineConfirm
                label={`Delete ${row.name}`}
                icon={trash}
                question="Delete for good?"
                confirmLabel="Delete"
                cancelLabel="Keep"
                onConfirm={() => setRows((list) => list.filter((item) => item.id !== row.id))}
              />
            </td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td className="py-3 text-muted-foreground">No backups</td>
          </tr>
        )}
      </tbody>
    </table>
  )
}

export const InTable: Story = { render: () => <TableDemo /> }
