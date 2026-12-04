import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { backupDays, type BackupAttempt, type BackupDayCell, type BackupDayState } from "./strip"

const stateWords: Record<BackupDayState, string> = {
  ok: "backed up",
  failed: "failed",
  running: "running",
  missing: "no backup",
}

function defaultDayLabel(cell: BackupDayCell): string {
  const when = cell.daysAgo === 0 ? "Today" : cell.daysAgo === 1 ? "Yesterday" : `${cell.daysAgo} days ago`
  const extra = cell.failed > 0 && cell.state !== "failed" ? `, ${cell.failed} failed` : ""
  return `${when}: ${stateWords[cell.state]}${extra}`
}

const markClass: Record<BackupDayState, string> = {
  ok: "h-4 bg-ok",
  failed: "h-2.5 bg-danger",
  running: "h-4 bg-transparent inset-ring-2 inset-ring-agent motion-safe:animate-pulse",
  missing: "h-1 bg-muted-foreground/40",
}

export interface BackupStripProps extends Omit<ComponentProps<"div">, "children"> {
  label: string
  attempts: readonly BackupAttempt[]
  today: number
  days?: number
  selectedDay?: number | null
  onDayClick?: (cell: BackupDayCell) => void
  dayLabel?: (cell: BackupDayCell) => string
  disabled?: boolean
}

function BackupStrip({
  label,
  attempts,
  today,
  days = 30,
  selectedDay,
  onDayClick,
  dayLabel = defaultDayLabel,
  disabled = false,
  className,
  style,
  ...props
}: BackupStripProps) {
  const cells = backupDays(attempts, today, days)
  const selectable = selectedDay !== undefined
  return (
    <div
      data-slot="backup-strip"
      role="group"
      aria-label={label}
      className={cn("grid min-w-0 items-end gap-px", className)}
      style={{ gridTemplateColumns: `repeat(${Math.max(1, cells.length)}, minmax(0, 1fr))`, ...style }}
      {...props}
    >
      {cells.map((cell) => {
        const text = dayLabel(cell)
        return (
          <button
            key={cell.day}
            type="button"
            data-slot="backup-strip-day"
            data-state={cell.state}
            data-today={cell.daysAgo === 0 || undefined}
            aria-label={text}
            aria-pressed={selectable ? selectedDay === cell.day : undefined}
            title={text}
            disabled={disabled}
            onClick={onDayClick ? () => onDayClick(cell) : undefined}
            className="relative flex min-h-6 min-w-0 flex-col items-center justify-end rounded-xs pb-1 outline-none not-disabled:hover:bg-hover focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-45 aria-pressed:bg-selected"
          >
            <span aria-hidden className={cn("block w-full max-w-2 rounded-xs", markClass[cell.state])} />
            {cell.daysAgo === 0 && (
              <span
                aria-hidden
                data-slot="backup-strip-today"
                className="absolute inset-x-0.5 bottom-0 h-0.5 rounded-full bg-primary"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}

export interface BackupLegendProps extends Omit<ComponentProps<"ul">, "children"> {
  labels?: Partial<Record<BackupDayState, string>>
}

const legendDefaults: Record<BackupDayState, string> = {
  ok: "Backed up",
  failed: "Failed",
  running: "Running",
  missing: "No backup",
}

const legendOrder: readonly BackupDayState[] = ["ok", "failed", "running", "missing"]

function BackupLegend({ labels, className, ...props }: BackupLegendProps) {
  return (
    <ul
      data-slot="backup-legend"
      className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground", className)}
      {...props}
    >
      {legendOrder.map((state) => (
        <li key={state} data-state={state} className="flex min-w-0 items-end gap-1.5">
          <span aria-hidden className={cn("block w-2 shrink-0 rounded-xs", markClass[state])} />
          <span className="truncate">{labels?.[state] ?? legendDefaults[state]}</span>
        </li>
      ))}
    </ul>
  )
}

export { BackupLegend, BackupStrip }
