import {
  BackupLegend,
  BackupStrip,
  BackupTable,
  Button,
  Empty,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  KpiTile,
  Meter,
  SwitchRow,
  Tag,
  cn,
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

type DeviceId = "pixel" | "tablet" | "daily"

interface Device {
  id: DeviceId
  name: string
  icon: ReactNode
}

const devices: readonly Device[] = [
  { id: "pixel", name: "Pixel-ish 6.1″", icon: <Smartphone /> },
  { id: "tablet", name: "Tablet 11″", icon: <Tablet /> },
  { id: "daily", name: "Daily", icon: <Smartphone /> },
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
  pixel: [
    backup("p1", "Before update to image 16.2", "before-update", 3.1 * gb, at(11, 28, 17, 2), true),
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
    if (i === 29 || k > 1) return { day, status: "ok" }
    if (id === "tablet" && i < 8) return null
    return { day, status: "failed" }
  }).filter((attempt): attempt is BackupAttempt => attempt !== null)
}

const histories: Record<DeviceId, BackupAttempt[]> = {
  pixel: history("pixel"),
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
    <div className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
      <h2 className="min-w-0 flex-1 truncate text-sm font-semibold" dir="auto">
        {title}
      </h2>
      {end ? <div className="flex min-w-0 items-center text-xs text-muted-foreground">{end}</div> : null}
    </div>
  )
}

function DeviceCard({
  device,
  count,
  selected,
  onSelect,
}: {
  device: Device
  count: number
  selected: boolean
  onSelect: () => void
}) {
  return (
    <div
      data-selected={selected || undefined}
      className={cn(
        "grid min-w-0 gap-2 rounded-xl bg-surface p-3 shadow-card",
        selected && "inset-ring-2 inset-ring-primary",
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className="flex min-h-7 min-w-0 items-center gap-2 rounded-sm text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
      >
        {device.icon}
        <span className="min-w-0 flex-1 truncate text-sm font-medium" title={device.name} dir="auto">
          {device.name}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{count} backups</span>
      </button>
      <BackupStrip label={`${device.name}, last 30 days`} attempts={histories[device.id]} today={today} />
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

const inspector = (
  <div className="min-w-0">
    <InspectorGroup title="Schedule">
      <SwitchRow label="Automatic backups" defaultChecked />
      <KeyValueList>
        <KeyValueRow label="Time" value="Daily, 04:00" />
      </KeyValueList>
      <SwitchRow label="Before updates" description="Back up before every image or app update" defaultChecked />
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
      <SwitchRow label="Encrypt copies" defaultChecked />
      <KeyValueList>
        <KeyValueRow label="Key" value="from env:BACKUP_KEY" mono />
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

const legend = <BackupLegend />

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
  initialDevice = "pixel",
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
      <div className="grid min-w-0 gap-5 p-4">
        <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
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
        <section className="grid min-w-0 gap-2" aria-label="Devices">
          <SectionTitle title="Devices" end={legend} />
          <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-3">
            {devices.map((d) => (
              <DeviceCard
                key={d.id}
                device={d}
                count={backups[d.id].length}
                selected={d.id === selected}
                onSelect={() => setSelected(d.id)}
              />
            ))}
          </div>
        </section>
        <section className="grid min-w-0 gap-2" aria-label={device?.name ?? "Backups"}>
          <SectionTitle title={device?.name} end="Restoring replaces everything on the device" />
          <div className="min-w-0 overflow-auto rounded-xl bg-surface shadow-card">
            <BackupTable
              backups={rows}
              now={now}
              timeZone="UTC"
              loading={loading}
              labels={{ device: "Backup", table: `Backups of ${device?.name ?? ""}` }}
              restoring={restoring}
              onRestore={(b) => setRestoring({ id: b.id, progress: 46 })}
              onDownload={fn()}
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
