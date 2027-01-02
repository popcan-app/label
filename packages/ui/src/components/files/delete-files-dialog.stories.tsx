import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { DeleteFilesDialog } from "./delete-files-dialog"

const deleteTrigger = <Button variant="danger">Delete</Button>

const meta = {
  title: "Components/Files/DeleteFilesDialog",
  component: DeleteFilesDialog,
  args: { defaultOpen: true, items: [{ id: "trip", name: "trip-plan.txt" }], onConfirm: fn(), onOpenChange: fn() },
} satisfies Meta<typeof DeleteFilesDialog>

export default meta
type Story = StoryObj<typeof meta>

export const OneItem: Story = {}

export const SeveralItems: Story = {
  args: {
    items: [
      { id: "trip", name: "trip-plan.txt" },
      { id: "statement", name: "statement-2026-11.pdf" },
      { id: "scans", name: "Scans" },
    ],
  },
}

export const ManyItems: Story = {
  args: { items: many(40, (index) => ({ id: `img-${index}`, name: `IMG_20261203_${1400 + index}.jpg` })) },
}

export const NoItems: Story = { args: { items: [] } }

export const Deleting: Story = { args: { open: true, deleting: true } }

export const LongNames: Story = {
  args: {
    items: [
      { id: "long", name: text.long },
      { id: "unbroken", name: `${text.unbroken}.pdf` },
    ],
  },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DeleteFilesDialog
        {...args}
        items={[
          { id: "list", name: "قائمة التسوق.md" },
          { id: "photo", name: "صورة.jpg" },
        ]}
        labels={{
          title: (count: number) => `حذف ${count} عناصر؟`,
          description: () => "لا يمكن استعادتها.",
          confirm: "حذف",
          cancel: "إلغاء",
        }}
      />
    </div>
  ),
}

function TriggeredDemo() {
  const [open, setOpen] = useState(false)
  return (
    <DeleteFilesDialog
      open={open}
      onOpenChange={setOpen}
      trigger={deleteTrigger}
      items={[
        { id: "trip", name: "trip-plan.txt" },
        { id: "statement", name: "statement-2026-11.pdf" },
      ]}
      onConfirm={() => setOpen(false)}
    />
  )
}

export const Interactive: Story = { args: { defaultOpen: false }, render: () => <TriggeredDemo /> }

export const AllLooks: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <LookGrid>
      <DeleteFilesDialog {...args} trigger={deleteTrigger} />
    </LookGrid>
  ),
}

export const StillCounting: Story = {
  args: {
    confirmDisabled: true,
    children: (
      <p role="status" className="text-sm text-muted-foreground">
        Counting the files…
      </p>
    ),
  },
}
