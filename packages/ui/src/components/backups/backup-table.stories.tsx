import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { LoadError } from "../load-error"
import { BackupTable, type BackupEntry } from "./backup-table"

const now = Date.UTC(2026, 11, 4, 14, 30)
const hour = 3_600_000

const sample: BackupEntry[] = [
  {
    id: "b1",
    device: "Pixel-ish 6.1″",
    name: "Before update to image 16.2",
    takenAt: now - 6 * 24 * hour,
    size: 3_328_599_654,
    kind: "before-update",
    pinned: true,
  },
  {
    id: "b2",
    device: "Pixel-ish 6.1″",
    name: "Daily",
    takenAt: now - 10.5 * hour,
    size: 432_013_312,
    kind: "scheduled",
  },
  {
    id: "b3",
    device: "Pixel-ish 6.1″",
    name: "Daily",
    takenAt: now - 34.5 * hour,
    size: 406_847_488,
    kind: "scheduled",
  },
  {
    id: "b4",
    device: "Tablet 11″",
    name: "Before Test Shop 0.9.0",
    takenAt: now - 51 * hour,
    size: 1_288_490_188,
    kind: "manual",
  },
  { id: "b5", device: "عرض خاص", name: "يومي", takenAt: now - 400 * 24 * hour, size: 100_663_296, kind: "scheduled" },
]

const many40 = many(40, (i): BackupEntry => ({
  id: `m${i}`,
  device: `Device ${(i % 3) + 1}`,
  name: "Daily",
  takenAt: now - i * 24 * hour,
  size: 400_000_000 + i * 1_000_000,
  kind: i % 7 === 0 ? "manual" : "scheduled",
}))

const longRow: BackupEntry[] = [
  { id: "l1", device: text.unbroken, name: text.long, takenAt: now, size: 1, kind: "manual" },
]

const failed = <LoadError title="Backups did not load" onRetry={fn()} />

const meta = {
  title: "Components/Backups/BackupTable",
  component: BackupTable,
  args: { backups: sample, now, onRestore: fn(), onDownload: fn(), onPin: fn(), onDelete: fn() },
  decorators: [(Story) => <div className="w-[44rem] max-w-full rounded-xl bg-surface shadow-card">{Story()}</div>],
} satisfies Meta<typeof BackupTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Restoring: Story = { args: { restoring: { id: "b2", progress: 46 } } }

export const RestoringIndeterminate: Story = { args: { restoring: { id: "b2", progress: null } } }

export const Deleting: Story = { args: { deletingId: "b3" } }

export const ReadOnly: Story = { args: { onRestore: undefined, onPin: undefined, onDelete: undefined } }

function PagedDemo() {
  const [page, setPage] = useState(1)
  const pageSize = 10
  const rows = many40.slice((page - 1) * pageSize, page * pageSize)
  return (
    <BackupTable
      backups={rows}
      now={now}
      onRestore={fn()}
      onDownload={fn()}
      onDelete={fn()}
      paging={{ page, pageSize, total: many40.length, onPageChange: setPage }}
    />
  )
}

export const ManyPaged: Story = { render: () => <PagedDemo /> }

export const Loading: Story = { args: { loading: true, backups: [] } }

export const Empty: Story = { args: { backups: [] } }

export const LoadFailed: Story = { args: { backups: [], empty: failed } }

export const NarrowAndLong: Story = {
  render: (args) => (
    <Narrow width={260}>
      <BackupTable {...args} backups={longRow} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <BackupTable {...args} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <BackupTable {...args} layout="cards" backups={sample.slice(0, 2)} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
