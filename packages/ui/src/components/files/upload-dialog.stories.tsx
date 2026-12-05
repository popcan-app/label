import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Upload } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import type { DropZoneItem } from "../data-display/drop-zone"
import { UploadDialog } from "./upload-dialog"

const mb = 1024 * 1024

const labels = {
  title: "Upload files",
  dropTitle: "Drop files here",
  dropActiveTitle: "Release to upload",
  choose: "Choose files",
  limits: () => "Up to 20 files, 100 MB each",
  summary: (done: number, total: number) => `${done} of ${total} uploaded`,
  cancel: "Cancel",
  done: "Done",
}

const uploadTrigger = (
  <Button variant="primary">
    <Upload aria-hidden />
    Upload
  </Button>
)

const plainTrigger = <Button>Upload</Button>

const uploading: DropZoneItem[] = [
  { id: "a", name: "receipt-earbuds.jpg", size: 640 * 1024, status: "done" },
  { id: "b", name: "lease.pdf", size: 2.4 * mb, status: "uploading", progress: 0.62 },
  { id: "c", name: "warranty.pdf", size: 210 * 1024, status: "queued" },
]

const finished: DropZoneItem[] = [
  { id: "a", name: "receipt-earbuds.jpg", size: 640 * 1024, status: "done" },
  { id: "b", name: "lease.pdf", size: 2.4 * mb, status: "done" },
  { id: "c", name: "warranty.pdf", size: 210 * 1024, status: "error", error: "The device stopped answering." },
]

const meta = {
  title: "Components/Files/UploadDialog",
  component: UploadDialog,
  args: {
    defaultOpen: true,
    destination: "To Shared folder / Documents",
    maxSize: 100 * mb,
    maxFiles: 20,
    onUpload: fn(),
    onCancel: fn(),
    onDone: fn(),
    onRemove: fn(),
    onRetry: fn(),
    onOpenChange: fn(),
    labels,
  },
} satisfies Meta<typeof UploadDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Uploading: Story = { args: { items: uploading } }

export const UnknownProgress: Story = {
  args: { items: [{ id: "a", name: "scan.pdf", size: 4 * mb, status: "uploading", progress: null }] },
}

export const FinishedWithError: Story = { args: { items: finished } }

export const Rejected: Story = {
  args: { status: "2 files were left out: holiday.mov is over 100 MB, notes.exe is not allowed." },
}

export const ImagesOnly: Story = {
  args: { accept: "image/*", maxFiles: 5, labels: { ...labels, limits: () => "Images only, up to 5" } },
}

export const Disabled: Story = { args: { disabled: true, destination: "Tablet 11″ is asleep. Wake it to upload." } }

export const ManyFiles: Story = {
  args: {
    items: many(70, (index) => ({
      id: `f${index}`,
      name: `IMG_20261203_${1400 + index}.jpg`,
      size: 2 * mb,
      status: index < 30 ? "done" : index === 30 ? "uploading" : "queued",
      progress: index === 30 ? 0.3 : undefined,
    })),
    maxItems: 12,
  },
}

export const LongNames: Story = {
  args: {
    destination: `To ${text.long}`,
    items: [
      { id: "u", name: `${text.unbroken}.pdf`, size: 12 * mb, status: "uploading", progress: 0.1 },
      { id: "l", name: text.long, size: 1 * mb, status: "error", error: text.long },
    ],
  },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <UploadDialog {...args} destination="إلى المجلد المشترك" items={uploading} />
    </div>
  ),
}

function UploadDemo() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<DropZoneItem[]>([])
  return (
    <UploadDialog
      open={open}
      onOpenChange={setOpen}
      trigger={uploadTrigger}
      destination="To Shared folder"
      maxSize={100 * mb}
      items={items}
      labels={labels}
      onUpload={(accepted) =>
        setItems([
          ...items,
          ...accepted.map((file, index) => ({
            id: `${items.length + index}`,
            name: file.name,
            size: file.size,
            status: "done" as const,
          })),
        ])
      }
      onRemove={(id) => setItems(items.filter((item) => item.id !== id))}
      onCancel={() => setItems([])}
      onDone={() => setItems([])}
    />
  )
}

export const Interactive: Story = { args: { defaultOpen: false }, render: () => <UploadDemo /> }

export const AllLooks: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <LookGrid>
      <UploadDialog {...args} items={uploading} trigger={plainTrigger} />
    </LookGrid>
  ),
}
