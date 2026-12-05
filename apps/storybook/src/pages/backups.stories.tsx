import {
  BackupDeviceRow,
  BackupLegend,
  BackupTable,
  Button,
  Empty,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  KpiTile,
  Meter,
  Switch,
  Tag,
  dayIndexOf,
  type BackupAttempt,
  type BackupEntry,
  type BackupRestoreState,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, HardDrive, HardDriveDownload, Smartphone, Tablet } from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

const mb = 1024 * 1024
const gb = 1024 * mb
const now = Date.UTC(2026, 11, 4, 14, 30)
const at = (month: number, day: number, hour: number, minute = 0) => Date.UTC(2026, month - 1, day, hour, minute)
const today = dayIndexOf(now)
const quotaGb = 120

type DeviceId = "phone" | "tablet" | "daily"

interface Device {
  id: DeviceId
  name: string
  icon: ReactNode
  count: string
}

const devices: readonly Device[] = [
  { id: "phone", name: "Phone 6.1″", icon: <Smartphone />, count: "6 backups" },
  { id: "tablet", name: "Tablet 11″", icon: <Tablet />, count: "2 backups" },
  { id: "daily", name: "Daily", icon: <Smartphone />, count: "3 backups" },
]

const backup = (
  id: string,
  name: string,
  kind: BackupEntry["kind"],
  size: number,
  takenAt: number,
  pinned = false,
): BackupEntry => ({ id, device: name, kind, size, takenAt, pinned })

const initialBackups: Record<DeviceId, BackupEntry[]> = {
  phone: [
    backup("p1", "Before update to image 16.2", "manual", 3.1 * gb, at(11, 28, 17, 2), true),
    backup("p2", "Daily", "scheduled", 412 * mb, at(12, 4, 4)),
    backup("p3", "Daily", "scheduled", 388 * mb, at(12, 3, 4)),
    backup("p4", "Before Test Shop 0.9.0", "manual", 1.2 * gb, at(12, 2, 11, 40)),
    backup("p5", "Daily", "scheduled", 401 * mb, at(12, 2, 4)),
    backup("p6", "Weekly", "scheduled", 2.9 * gb, at(11, 30, 4)),
  ],
  tablet: [
    backup("t1", "Daily", "scheduled", 96 * mb, at(12, 4, 4)),
    backup("t2", "Weekly", "scheduled", 1.4 * gb, at(11, 30, 4)),
  ],
  daily: [
    backup("d1", "Daily", "scheduled", 620 * mb, at(12, 4, 4)),
    backup("d2", "Before bank app update", "manual", 4.2 * gb, at(11, 21, 20, 15), true),
    backup("d3", "Daily", "scheduled", 598 * mb, at(12, 3, 4)),
  ],
}

function history(id: DeviceId): BackupAttempt[] {
  return Array.from({ length: 30 }, (_, i): BackupAttempt | null => {
    const k = (i * 7 + id.length * 3) % 11
    const day = today - 29 + i
    if (i === 29 || k > 1) return { day, status: "ok", weekly: i % 7 === 2 }
    if (id === "tablet" && i < 8) return null
    return { day, status: "failed" }
  }).filter((attempt): attempt is BackupAttempt => attempt !== null)
}

const histories: Record<DeviceId, BackupAttempt[]> = {
  phone: history("phone"),
  tablet: history("tablet"),
  daily: history("daily"),
}

function storedGb(all: Record<DeviceId, BackupEntry[]>): number {
  return Object.values(all)
    .flat()
    .reduce((sum, b) => sum + b.size / gb, 0)
}

function SectionTitle({ title, end }: { title: ReactNode; end?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
      <h2 className="min-w-0 flex-1 truncate text-2xs font-semibold text-muted-foreground" dir="auto">
        {title}
      </h2>
      {end ? <div className="flex min-w-0 items-center text-2xs font-medium text-muted-foreground">{end}</div> : null}
    </div>
  )
}

const serverDisk = (
  <span className="flex min-w-0 items-center gap-2 text-foreground">
    <HardDrive aria-hidden className="size-4 shrink-0" />
    <span className="truncate">Server disk</span>
  </span>
)

const primaryTag = (
  <Tag tone="ok" size="sm">
    Primary
  </Tag>
)

const copyTarget = (
  <span className="flex min-w-0 items-center gap-2 text-foreground">
    <Cloud aria-hidden className="size-4 shrink-0" />
    <span className="truncate font-mono text-xs" title="s3.example.com">
      s3.example.com
    </span>
  </span>
)

const copyTag = <Tag size="sm">Copy</Tag>

const autoSwitch = <Switch aria-label="Automatic backups" defaultChecked onCheckedChange={fn()} />
const beforeUpdatesSwitch = <Switch aria-label="Back up before updates" defaultChecked onCheckedChange={fn()} />
const encryptSwitch = <Switch aria-label="Encrypt copies" defaultChecked onCheckedChange={fn()} />
const backupKey = <span className="text-muted-foreground">from env:BACKUP_KEY</span>
const timeValue = <span className="tabular-nums">Daily, 04:00</span>

const inspector = (
  <div className="min-w-0">
    <InspectorGroup title="Schedule">
      <KeyValueList>
        <KeyValueRow label="Automatic backups" value={autoSwitch} />
        <KeyValueRow label="Time" value={timeValue} />
        <KeyValueRow label="Before updates" value={beforeUpdatesSwitch} />
      </KeyValueList>
    </InspectorGroup>
    <InspectorGroup title="Keep">
      <KeyValueList>
        <KeyValueRow label="Daily" value="7" />
        <KeyValueRow label="Weekly" value="4" />
        <KeyValueRow label="Pinned" value="Forever" />
      </KeyValueList>
    </InspectorGroup>
    <InspectorGroup title="Where">
      <KeyValueList>
        <KeyValueRow label={serverDisk} value={primaryTag} />
        <KeyValueRow label={copyTarget} value={copyTag} />
      </KeyValueList>
    </InspectorGroup>
    <InspectorGroup title="Encryption">
      <KeyValueList>
        <KeyValueRow label="Encrypt copies" value={encryptSwitch} />
        <KeyValueRow label="Key" value={backupKey} mono />
      </KeyValueList>
    </InspectorGroup>
  </div>
)

const backUpNow = (
  <Button variant="primary" onClick={fn()}>
    <HardDriveDownload aria-hidden />
    Back up now
  </Button>
)

const legend = (
  <BackupLegend
    items={["ok", "weekly", "failed"]}
    labels={{ ok: "daily", weekly: "weekly", failed: "missed" }}
    className="text-2xs font-normal"
  />
)

const emptyIcon = <HardDriveDownload />

const noBackups = (
  <Empty
    icon={emptyIcon}
    title="No backups yet"
    description="The first one is taken tonight at 04:00, or now with Back up now."
  />
)

interface BackupsPageProps {
  initial?: Record<DeviceId, BackupEntry[]>
  initialDevice?: DeviceId
  initialRestoring?: BackupRestoreState | null
  loading?: boolean
}

function BackupsPage({
  initial = initialBackups,
  initialDevice = "phone",
  initialRestoring = null,
  loading = false,
}: BackupsPageProps) {
  const [backups, setBackups] = useState(initial)
  const [selected, setSelected] = useState<DeviceId>(initialDevice)
  const [restoring, setRestoring] = useState<BackupRestoreState | null>(initialRestoring)
  const stored = storedGb(backups)
  const device = devices.find((d) => d.id === selected) ?? devices[0]
  const rows = backups[selected]

  return (
    <PageShell
      section="backups"
      subtitle="Full device copies you can restore"
      actions={backUpNow}
      inspector={inspector}
      inspectorLabel="Backup settings"
      status={`${stored.toFixed(1)} GB in backups`}
    >
      <div className="grid min-w-0 gap-2 px-4.5 py-4">
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(9.375rem,1fr))] gap-2.5">
          <KpiTile label="Stored" value={`${stored.toFixed(1)} GB`} hint={`of ${quotaGb} GB quota`} loading={loading}>
            <Meter
              value={stored}
              max={quotaGb}
              label="Quota used"
              valueText={`${stored.toFixed(1)} of ${quotaGb} GB`}
              className="mt-1.5"
            />
          </KpiTile>
          <KpiTile label="Last backup" value="Today 04:00" hint="all devices, 2 min" loading={loading} />
          <KpiTile label="Next" value="Today 18:00" hint="daily task" loading={loading} />
          <KpiTile label="Restores" value="2" hint="this month" loading={loading} />
        </div>
        <section className="mt-2.5 grid min-w-0 gap-2" aria-label="Devices">
          <SectionTitle title="Devices" end={legend} />
          <div className="grid min-w-0 gap-1.5">
            {devices.map((d) => (
              <BackupDeviceRow
                key={d.id}
                name={d.name}
                icon={d.icon}
                count={d.count}
                attempts={histories[d.id]}
                today={today}
                selected={d.id === selected}
                onSelect={() => setSelected(d.id)}
              />
            ))}
          </div>
        </section>
        <section className="mt-3 grid min-w-0 gap-2" aria-label={device?.name ?? "Backups"}>
          <SectionTitle title={device?.name} end="Restoring replaces everything on the device" />
          <div className="squircle min-w-0 overflow-auto rounded-xl bg-surface inset-ring inset-ring-border">
            <BackupTable
              backups={rows}
              now={now}
              timeZone="UTC"
              loading={loading}
              labels={{ device: "Backup", table: `Backups of ${device?.name ?? ""}` }}
              restoring={restoring}
              onRestore={(b) => setRestoring({ id: b.id, progress: 46 })}
              onDownload={fn()}
              onPin={(b) =>
                setBackups((all) => ({
                  ...all,
                  [selected]: all[selected].map((row) => (row.id === b.id ? { ...row, pinned: !row.pinned } : row)),
                }))
              }
              onDelete={(b) =>
                setBackups((all) => ({ ...all, [selected]: all[selected].filter((row) => row.id !== b.id) }))
              }
              empty={noBackups}
            />
          </div>
        </section>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Backups",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <BackupsPage /> }

export const Restoring: Story = {
  render: () => <BackupsPage initialRestoring={{ id: "p2", progress: 46 }} />,
}

export const NoBackups: Story = {
  render: () => <BackupsPage initial={{ ...initialBackups, tablet: [] }} initialDevice="tablet" />,
}

export const Loading: Story = { render: () => <BackupsPage loading /> }
