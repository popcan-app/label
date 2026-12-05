import { LookGrid, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { FolderPlus } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { NewFolderDialog } from "./new-folder-dialog"

const newFolderTrigger = (
  <IconButton label="New folder">
    <FolderPlus aria-hidden />
  </IconButton>
)

const existing = ["Documents", "Photos", "Scans", "shopping-list.md"]

const labels = {
  title: "New folder",
  name: "Name",
  placeholder: "Untitled folder",
  create: "Create",
  cancel: "Cancel",
  empty: "Enter a name.",
  invalid: "Names can't contain / \\ : * ? \" < > | or end with a dot.",
  tooLong: "Names can be up to 255 characters.",
  exists: "A folder or file with this name already exists here.",
}

const meta = {
  title: "Components/Files/NewFolderDialog",
  component: NewFolderDialog,
  args: {
    defaultOpen: true,
    location: "In Shared folder",
    existingNames: existing,
    onCreate: fn(),
    onOpenChange: fn(),
    labels,
  },
} satisfies Meta<typeof NewFolderDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NameExists: Story = { args: { defaultName: "photos" } }

export const InvalidCharacters: Story = { args: { defaultName: "trip: day 1/2" } }

export const Creating: Story = { args: { defaultName: "Receipts", creating: true } }

export const Failed: Story = {
  args: { defaultName: "Receipts", error: "The device stopped answering. Try again." },
}

export const LongNameNarrow: Story = {
  args: { defaultName: text.unbroken, location: `In Shared folder / ${text.long}` },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NewFolderDialog
        {...args}
        location="في المجلد المشترك"
        labels={{ ...labels, title: "مجلد جديد", name: "الاسم", create: "إنشاء", cancel: "إلغاء" }}
      />
    </div>
  ),
}

function TriggeredDemo() {
  const [open, setOpen] = useState(false)
  const [names, setNames] = useState(existing)
  return (
    <NewFolderDialog
      open={open}
      onOpenChange={setOpen}
      trigger={newFolderTrigger}
      location="In Shared folder"
      existingNames={names}
      labels={labels}
      onCreate={(name) => {
        setNames([...names, name])
        setOpen(false)
      }}
    />
  )
}

export const Interactive: Story = { args: { defaultOpen: false }, render: () => <TriggeredDemo /> }

export const AllLooks: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <LookGrid>
      <NewFolderDialog {...args} trigger={newFolderTrigger} />
    </LookGrid>
  ),
}
