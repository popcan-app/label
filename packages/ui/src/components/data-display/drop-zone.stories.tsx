import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DropZone, type DropZoneItem } from "./drop-zone"
import { formatBytes } from "./files"

const items: DropZoneItem[] = [
  { id: "1", name: "home.conf", size: 412, status: "done" },
  { id: "2", name: "photos-2026.zip", size: 48_000_000, status: "uploading", progress: 0.42 },
  { id: "3", name: "notes.txt", size: 2_048, status: "queued" },
  { id: "4", name: "installer.apk", size: 92_000_000, status: "error", error: "Larger than 64 MB" },
  { id: "5", name: "scan.pdf", size: 640_000, status: "uploading", progress: null },
]

const meta = {
  title: "Components/DataDisplay/DropZone",
  component: DropZone,
  args: {
    onFiles: fn(),
    description: "Any file up to 64 MB",
    maxSize: 64 * 1024 * 1024,
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof DropZone>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithItems: Story = {
  args: { items, onRemove: fn(), onRetry: fn(), status: "1 of 5 uploaded" },
}

function PickDemo() {
  const [picked, setPicked] = useState<DropZoneItem[]>([])
  return (
    <DropZone
      accept=".conf"
      maxSize={64 * 1024}
      maxFiles={5}
      description={`WireGuard .conf, up to ${formatBytes(64 * 1024)}`}
      title="Drop a .conf file here"
      onFiles={(accepted, rejected) =>
        setPicked((current) =>
          [
            ...current,
            ...accepted.map((file, i) => ({
              id: `${current.length + i}-${file.name}`,
              name: file.name,
              size: file.size,
              status: "done" as const,
            })),
            ...rejected.map((entry, i) => ({
              id: `r${current.length + i}-${entry.file.name}`,
              name: entry.file.name,
              size: entry.file.size,
              status: "error" as const,
              error:
                entry.reason === "type" ? "Not a .conf file" : entry.reason === "size" ? "Too large" : "Too many files",
            })),
          ].slice(-20),
        )
      }
      items={picked}
      onRemove={(id) => setPicked((current) => current.filter((item) => item.id !== id))}
    />
  )
}

export const AcceptAndReject: Story = {
  render: () => <PickDemo />,
}

export const Disabled: Story = {
  args: { disabled: true, description: "Wake the tablet to upload files" },
}

export const SingleFile: Story = {
  args: { multiple: false, title: "Drop an APK here", buttonLabel: "Choose an APK", accept: ".apk" },
}

export const LongNamesNarrow: Story = {
  render: (args) => (
    <Narrow>
      <DropZone
        {...args}
        title={text.long}
        items={[
          { id: "a", name: text.unbroken, size: 1, status: "uploading", progress: 0.1 },
          { id: "b", name: text.long, status: "error", error: text.long },
        ]}
        onRemove={fn()}
      />
    </Narrow>
  ),
}

export const ManyItemsCapped: Story = {
  args: {
    items: many(80, (i) => ({ id: `m${i}`, name: `photo-${i + 1}.jpg`, size: 2_400_000, status: "done" as const })),
    maxItems: 8,
  },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DropZone
        {...args}
        title="أفلت الملفات هنا"
        buttonLabel="اختر الملفات"
        items={items.slice(0, 2)}
        onRemove={fn()}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DropZone {...args} items={items.slice(1, 4)} />
    </LookGrid>
  ),
}
