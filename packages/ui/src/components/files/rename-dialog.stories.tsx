import { LookGrid, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { RenameDialog } from "./rename-dialog"

const renameTrigger = (
  <IconButton label="Rename">
    <Pencil aria-hidden />
  </IconButton>
)

const existing = ["Documents", "Photos", "Scans", "shopping-list.md", "trip-plan.txt"]

const meta = {
  title: "Components/Files/RenameDialog",
  component: RenameDialog,
  args: {
    defaultOpen: true,
    location: "In Shared folder",
    name: "shopping-list.md",
    existingNames: existing,
    onRename: fn(),
    onOpenChange: fn(),
  },
} satisfies Meta<typeof RenameDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Folder: Story = { args: { name: "Scans", folder: true } }

export const Renaming: Story = { args: { renaming: true } }

export const Failed: Story = { args: { error: "The device stopped answering. Try again." } }

export const LongNameNarrow: Story = {
  args: { name: `${text.unbroken}.pdf`, location: `In Shared folder / ${text.long}` },
}

export const NoOtherNames: Story = { args: { existingNames: [] } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RenameDialog
        {...args}
        name="قائمة التسوق.md"
        location="في المجلد المشترك"
        labels={{ title: "إعادة التسمية", name: "الاسم", rename: "إعادة التسمية", cancel: "إلغاء" }}
      />
    </div>
  ),
}

function TriggeredDemo() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("trip-plan.txt")
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="min-w-0 truncate text-sm" dir="auto" title={name}>
        {name}
      </span>
      <RenameDialog
        open={open}
        onOpenChange={setOpen}
        trigger={renameTrigger}
        location="In Shared folder"
        name={name}
        existingNames={existing}
        onRename={(next) => {
          setName(next)
          setOpen(false)
        }}
      />
    </div>
  )
}

export const Interactive: Story = { args: { defaultOpen: false }, render: () => <TriggeredDemo /> }

export const AllLooks: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <LookGrid>
      <RenameDialog {...args} trigger={renameTrigger} />
    </LookGrid>
  ),
}
