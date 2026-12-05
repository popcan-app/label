import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { BackupLegend, BackupStrip } from "./backup-strip"
import type { BackupAttempt, BackupDayCell } from "./strip"

const today = 20_426

function history(seed: number): BackupAttempt[] {
  return Array.from({ length: 30 }, (_, index): BackupAttempt | null => {
    const k = (index * 7 + seed * 3) % 11
    if (k === 0) return null
    if (k === 1) return { day: today - 29 + index, status: "failed" }
    return { day: today - 29 + index, status: "ok", weekly: index % 7 === 2 }
  }).filter((attempt): attempt is BackupAttempt => attempt !== null)
}

const mixed: BackupAttempt[] = [...history(5), { day: today, status: "running" }]

const meta = {
  title: "Components/Backups/BackupStrip",
  component: BackupStrip,
  args: { label: "Last 30 days", attempts: mixed, today },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof BackupStrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Clickable: Story = { args: { onDayClick: fn() } }

export const WithLegend: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <BackupStrip {...args} />
      <BackupLegend />
      <BackupLegend items={["ok", "weekly", "failed"]} labels={{ ok: "daily", weekly: "weekly", failed: "missed" }} />
    </div>
  ),
}

function SelectableDemo() {
  const [selected, setSelected] = useState<number | null>(today)
  const pick = (cell: BackupDayCell) => setSelected(cell.day)
  return <BackupStrip label="Last 30 days" attempts={mixed} today={today} selectedDay={selected} onDayClick={pick} />
}

export const Selectable: Story = { render: () => <SelectableDemo /> }

export const AllFailed: Story = {
  args: { attempts: Array.from({ length: 30 }, (_, i): BackupAttempt => ({ day: today - i, status: "failed" })) },
}

export const Empty: Story = { args: { attempts: [] } }

export const Disabled: Story = { args: { disabled: true, onDayClick: fn() } }

export const SevenDays: Story = { args: { days: 7 } }

export const NarrowAndLong: Story = {
  render: (args) => (
    <Narrow width={160}>
      <BackupStrip {...args} label={text.long} />
      <BackupLegend labels={{ ok: text.long, missing: text.unbroken }} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="flex flex-col gap-2">
      <BackupStrip {...args} />
      <BackupLegend />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <BackupStrip {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
