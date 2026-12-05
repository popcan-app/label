import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CleanupNotice, StorageCleanup, type CleanupItem, type CleanupStatus } from "./storage-cleanup"

const GB = 1024 ** 3
const MB = 1024 ** 2

const items: CleanupItem[] = [
  {
    id: "snapshots",
    label: "Old snapshots",
    description: "12 snapshots older than 30 days",
    bytes: 22 * GB,
    kind: "snapshots",
  },
  {
    id: "recordings",
    label: "Session recordings",
    description: "Older than 14 days",
    bytes: 9.4 * GB,
    kind: "recordings",
  },
  { id: "logs", label: "Logcat", bytes: 3.1 * GB, kind: "logs" },
  { id: "caches", label: "Image build caches", bytes: 3.6 * GB, kind: "caches" },
  {
    id: "artifacts",
    label: "Skill artifacts",
    description: "Runs past the last 20",
    bytes: 640 * MB,
    kind: "artifacts",
  },
  {
    id: "pinned",
    label: "Pinned snapshots",
    bytes: 4 * GB,
    kind: "snapshots",
    disabledReason: "Pinned snapshots stay until you unpin them.",
  },
]

const meta = {
  title: "Components/StorageCleanup",
  component: StorageCleanup,
  args: { items, onCleanUp: fn(), title: "Free space now", description: "Pick what can go from home-box.test." },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof StorageCleanup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function CleanupDemo() {
  const [status, setStatus] = useState<CleanupStatus>("idle")
  const [freed, setFreed] = useState(0)
  return (
    <StorageCleanup
      items={items}
      status={status}
      freedBytes={freed}
      onCleanUp={(ids) => {
        setFreed(items.filter((item) => ids.includes(item.id)).reduce((n, item) => n + item.bytes, 0))
        setStatus("done")
      }}
    />
  )
}

export const Interactive: Story = { render: () => <CleanupDemo /> }

export const NothingSelected: Story = { args: { selected: [] } }

export const Running: Story = { args: { status: "running", progress: 0.42 } }

export const RunningUnknownProgress: Story = { args: { status: "running", progress: null } }

export const Done: Story = { args: { status: "done", freedBytes: 38.1 * GB, items: [] } }

export const Failed: Story = { args: { status: "error", error: "The disk is busy. Try again in a minute." } }

export const Disabled: Story = { args: { disabledReason: "A backup is running. Clean up when it finishes." } }

export const Loading: Story = { args: { loading: true, items: [] } }

export const Empty: Story = { args: { items: [] } }

export const Unframed: Story = { args: { framed: false, title: undefined, description: undefined } }

export const ManyItems: Story = {
  args: {
    items: many(80, (index) => ({ id: `i${index}`, label: `Snapshot ${index + 1}`, bytes: (index + 1) * 120 * MB })),
  },
}

export const Paged: Story = {
  args: {
    items: many(80, (index) => ({ id: `i${index}`, label: `Snapshot ${index + 1}`, bytes: (index + 1) * 120 * MB })),
    maxItems: 20,
    hasMore: true,
    onLoadMore: fn(),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <StorageCleanup
        {...args}
        title={text.long}
        items={[
          { id: "a", label: text.long, description: text.unbroken, bytes: 999 * GB },
          { id: "b", label: text.unbroken, bytes: 1, disabledReason: text.long },
        ]}
        error={text.unbroken}
        status="error"
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StorageCleanup
        {...args}
        title="تحرير المساحة"
        description="اختر ما يمكن حذفه."
        items={[
          { id: "s", label: "لقطات قديمة", bytes: 22 * GB },
          { id: "l", label: "السجلات", bytes: 3 * GB },
        ]}
        labels={{
          selectAll: "تحديد الكل",
          cleanUp: "تنظيف",
          total: (size, count) => `${size} في ${count} عناصر`,
        }}
      />
    </div>
  ),
}

export const Notice: Story = {
  render: () => (
    <div className="grid max-w-72 gap-2">
      <CleanupNotice message="Disk is 81% full" onClick={fn()} />
      <CleanupNotice message={text.long} actionLabel={text.unbroken} onClick={fn()} />
      <CleanupNotice message="Cleanup is running" disabled />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid gap-2">
        <CleanupNotice message="Disk is 81% full" onClick={fn()} />
        <StorageCleanup {...args} />
      </div>
    </LookGrid>
  ),
}
