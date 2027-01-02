import { Copy, Download, FolderInput, Trash2, X } from "lucide-react"
import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { Button, IconButton } from "../button"

export interface BulkBarLabels {
  toolbar: string
  download: string
  copy: string
  move: string
  delete: string
  clear: string
  countText: (count: number) => string
}

export const bulkBarLabels: BulkBarLabels = {
  toolbar: "Selection",
  download: "Download",
  copy: "Copy to…",
  move: "Move to…",
  delete: "Delete",
  clear: "Clear selection",
  countText: (count) => `${count} selected`,
}

export interface BulkBarProps extends Omit<ComponentProps<"div">, "children"> {
  count: number
  onDownload?: () => void
  onCopy?: () => void
  onMove?: () => void
  onDelete?: () => void
  onClear: () => void
  busy?: boolean
  countText?: (count: number) => string
  labels?: Partial<BulkBarLabels>
}

const compactButton = "@max-lg/bulk-bar:min-w-6 @max-lg/bulk-bar:px-0 @max-lg/bulk-bar:[&_svg]:size-4"
const compactLabel = "truncate @max-lg/bulk-bar:sr-only"

function BulkBar({
  count,
  onDownload,
  onCopy,
  onMove,
  onDelete,
  onClear,
  busy = false,
  countText,
  labels,
  className,
  ...props
}: BulkBarProps) {
  const shown = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
  if (shown === 0) return null
  const text = { ...bulkBarLabels, ...labels }
  const countLabel = countText ?? text.countText
  return (
    <div
      data-slot="bulk-bar"
      role="toolbar"
      aria-label={text.toolbar}
      aria-busy={busy || undefined}
      className={cn(
        "@container/bulk-bar squircle flex min-w-0 items-center gap-1.5 rounded-2xl bg-glass px-2.5 py-2 animate-pop-in motion-safe:backdrop-blur-md @max-lg/bulk-bar:gap-1",
        className,
      )}
      {...props}
    >
      <span
        data-slot="bulk-bar-count"
        aria-live="polite"
        className="min-w-0 flex-1 truncate text-sm font-bold tabular-nums @max-lg/bulk-bar:ps-1"
      >
        <span aria-hidden className="hidden @max-lg/bulk-bar:inline">
          {shown}
        </span>
        <span className="@max-lg/bulk-bar:sr-only">{countLabel(shown)}</span>
      </span>
      {onDownload && (
        <Button size="sm" disabled={busy} title={text.download} className={compactButton} onClick={onDownload}>
          <Download aria-hidden />
          <span className={compactLabel}>{text.download}</span>
        </Button>
      )}
      {onCopy && (
        <Button size="sm" disabled={busy} title={text.copy} className={compactButton} onClick={onCopy}>
          <Copy aria-hidden />
          <span className={compactLabel}>{text.copy}</span>
        </Button>
      )}
      {onMove && (
        <Button size="sm" disabled={busy} title={text.move} className={compactButton} onClick={onMove}>
          <FolderInput aria-hidden />
          <span className={compactLabel}>{text.move}</span>
        </Button>
      )}
      {onDelete && (
        <Button
          size="sm"
          variant="danger-ghost"
          disabled={busy}
          title={text.delete}
          className={compactButton}
          onClick={onDelete}
        >
          <Trash2 aria-hidden />
          <span className={compactLabel}>{text.delete}</span>
        </Button>
      )}
      <IconButton size="sm" label={text.clear} onClick={onClear}>
        <X aria-hidden />
      </IconButton>
    </div>
  )
}

export { BulkBar }
