import { Copy, Download, Folder, Pause, Pencil, Play, TriangleAlert } from "lucide-react"
import { useMemo, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Button, IconButton } from "../button"
import { Empty } from "../empty"
import { KeyValueList, KeyValueRow } from "../inspector"
import { Skeleton } from "../skeleton"
import { AppIcon } from "../launcher/app-icon"
import { FileActorName, FileIcon, FileThumb } from "./file-icon"
import { clampPeaks, formatModified, formatSize, waveformPeaks, type FileEntry, type FileKind } from "./file-model"

export interface FilePreviewLabels {
  edit: string
  save: string
  cancel: string
  download: string
  copyTo: string
  install: string
  open: string
  play: string
  pause: string
  where: string
  modified: string
  madeBy: string
  agents: string
  editor: string
}

export const defaultFilePreviewLabels: FilePreviewLabels = {
  edit: "Edit",
  save: "Save",
  cancel: "Cancel",
  download: "Download",
  copyTo: "Copy to…",
  install: "Install on…",
  open: "Open",
  play: "Play",
  pause: "Pause",
  where: "Where",
  modified: "Modified",
  madeBy: "Made by",
  agents: "Agents",
  editor: "File contents",
}

export const defaultFileKindLabels: Record<FileKind, string> = {
  folder: "Folder",
  text: "Text",
  image: "Image",
  pdf: "PDF",
  apk: "Android app",
  audio: "Audio",
  video: "Video",
  archive: "Archive",
  other: "File",
}

export interface FileTextEditing {
  editing: boolean
  draft: string
  onDraftChange: (draft: string) => void
  onEdit: () => void
  onSave: () => void
  onCancel: () => void
  saving?: boolean
}

export interface FileApkInfo {
  appName: string
  packageName: string
  iconSrc?: string
  onInstall?: () => void
}

export interface FileAudioInfo {
  durationText: string
  playing?: boolean
  onPlayToggle?: () => void
  peaks?: readonly number[]
}

export interface FilePreviewProps extends Omit<ComponentProps<"div">, "children"> {
  entry: FileEntry | null | undefined
  now: number
  offsetMinutes?: number
  formatDate?: (at: number | undefined) => string
  loading?: boolean
  location?: string
  agentAccess?: ReactNode
  sensitiveNotice?: ReactNode
  empty?: ReactNode
  text?: string
  textEditing?: FileTextEditing
  imageSrc?: string
  imageLabel?: string
  pdfPageText?: string
  apk?: FileApkInfo
  audio?: FileAudioInfo
  folderItemsText?: string
  onOpen?: () => void
  onDownload?: () => void
  onCopyTo?: () => void
  actions?: ReactNode
  kindLabels?: Partial<Record<FileKind, string>>
  labels?: Partial<FilePreviewLabels>
}

const defaultEmpty = <Empty title="Nothing selected" />

const panel = "grid min-w-0 justify-items-center gap-1.5 rounded-2xl bg-surface px-3 py-5 text-center shadow-raise"

const pdfLines = ["w-3/5 h-2.5", "w-full", "w-[85%]", "w-full", "w-2/5"] as const

const maxPreviewChars = 200_000

function FilePreview({
  entry,
  now,
  offsetMinutes,
  formatDate,
  loading = false,
  location,
  agentAccess,
  sensitiveNotice,
  empty = defaultEmpty,
  text,
  textEditing,
  imageSrc,
  imageLabel,
  pdfPageText,
  apk,
  audio,
  folderItemsText,
  onOpen,
  onDownload,
  onCopyTo,
  actions,
  kindLabels,
  labels,
  className,
  ...props
}: FilePreviewProps) {
  const actor = entry?.madeBy
  const madeBy = useMemo(() => (actor ? <FileActorName actor={actor} /> : null), [actor])
  if (!entry) {
    return (
      <div data-slot="file-preview" data-state="empty" className={cn("min-w-0", className)} {...props}>
        {empty}
      </div>
    )
  }
  const copy = { ...defaultFilePreviewLabels, ...labels }
  const kinds = { ...defaultFileKindLabels, ...kindLabels }
  const editing = !loading && entry.kind === "text" && textEditing?.editing === true
  const shownText = (text ?? "").slice(0, maxPreviewChars)

  let body: ReactNode = null
  if (loading) {
    body = (
      <div data-slot="file-preview-loading" aria-busy="true" className="grid min-w-0 gap-2">
        <Skeleton className="aspect-4/3 h-auto w-full rounded-2xl" />
        <Skeleton className="w-2/3" />
      </div>
    )
  } else if (entry.kind === "image") {
    body = (
      <div role="img" aria-label={imageLabel ?? entry.name} data-slot="file-preview-image" className="min-w-0">
        <FileThumb name={entry.name} src={imageSrc ?? entry.thumbnailSrc} shape="wide" className="rounded-2xl" />
      </div>
    )
  } else if (entry.kind === "text") {
    body = editing ? (
      <textarea
        data-slot="file-preview-editor"
        aria-label={copy.editor}
        spellCheck={false}
        dir="auto"
        value={textEditing.draft}
        disabled={textEditing.saving}
        onChange={(event) => textEditing.onDraftChange(event.target.value)}
        className="block min-h-56 w-full min-w-0 resize-y rounded-xl bg-surface p-3 font-mono text-xs leading-relaxed inset-ring inset-ring-input outline-none focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:opacity-45"
      />
    ) : (
      <pre
        data-slot="file-preview-text"
        dir="auto"
        className="m-0 max-h-80 min-w-0 overflow-auto rounded-xl bg-surface p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap inset-ring inset-ring-border [overflow-wrap:anywhere] [scrollbar-width:thin]"
      >
        {shownText}
      </pre>
    )
  } else if (entry.kind === "pdf") {
    body = (
      <div
        data-slot="file-preview-pdf"
        className="mx-auto grid aspect-3/4 w-full max-w-64 content-start gap-2 rounded-xl bg-paper px-4 py-5 text-paper-foreground shadow-card"
      >
        {pdfLines.map((line) => (
          <span key={line} aria-hidden className={cn("block h-1.5 rounded-full bg-current opacity-15", line)} />
        ))}
        {pdfPageText && <span className="mt-auto text-2xs opacity-60 tabular-nums">{pdfPageText}</span>}
      </div>
    )
  } else if (entry.kind === "apk" && apk) {
    body = (
      <div data-slot="file-preview-apk" className={panel}>
        <AppIcon name={apk.appName} src={apk.iconSrc} size="xl" />
        <span className="max-w-full min-w-0 truncate text-sm font-semibold" dir="auto" title={apk.appName}>
          {apk.appName}
        </span>
        <span className="max-w-full min-w-0 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]">
          {apk.packageName}
        </span>
        {apk.onInstall && (
          <Button size="sm" variant="primary" className="mt-1" onClick={apk.onInstall}>
            {copy.install}
          </Button>
        )}
      </div>
    )
  } else if (entry.kind === "audio" && audio) {
    const bars = (audio.peaks ? clampPeaks(audio.peaks) : waveformPeaks(entry.name)).map((height, position) => ({
      id: `bar-${position}`,
      height,
    }))
    body = (
      <div
        data-slot="file-preview-audio"
        className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3 shadow-raise"
      >
        <IconButton
          variant="primary"
          label={audio.playing ? copy.pause : copy.play}
          disabled={!audio.onPlayToggle}
          onClick={audio.onPlayToggle}
          className="rounded-full"
        >
          {audio.playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </IconButton>
        <span aria-hidden className="flex h-8 min-w-0 flex-1 items-center gap-px overflow-hidden">
          {bars.map((bar) => (
            <span
              key={bar.id}
              className="block min-w-px flex-1 rounded-full bg-primary opacity-60"
              style={{ height: `${bar.height}%` }}
            />
          ))}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{audio.durationText}</span>
      </div>
    )
  } else if (entry.kind === "folder") {
    body = (
      <div data-slot="file-preview-folder" className={panel}>
        <Folder aria-hidden className="size-10 text-warn" />
        {folderItemsText && <span className="text-sm text-muted-foreground tabular-nums">{folderItemsText}</span>}
        {onOpen && (
          <Button size="sm" className="mt-1" onClick={onOpen}>
            {copy.open}
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      data-slot="file-preview"
      data-kind={entry.kind}
      data-state={loading ? "loading" : editing ? "editing" : "viewing"}
      className={cn("grid min-w-0 gap-3 p-3.5", className)}
      {...props}
    >
      <div data-slot="file-preview-header" className="flex min-w-0 items-center gap-2.5">
        <FileIcon name={entry.name} kind={entry.kind} />
        <div className="grid min-w-0 flex-1">
          <span className="truncate text-sm font-semibold" dir="auto" title={entry.name}>
            {entry.name}
          </span>
          <span className="truncate text-xs text-muted-foreground tabular-nums">
            {entry.kind === "folder" ? kinds.folder : `${kinds[entry.kind]} · ${formatSize(entry.size)}`}
          </span>
        </div>
      </div>
      {entry.sensitive && sensitiveNotice && (
        <div
          data-slot="file-preview-sensitive"
          role="note"
          className="flex min-w-0 items-start gap-2 rounded-xl bg-warn-soft px-3 py-2 text-xs [overflow-wrap:anywhere]"
        >
          <TriangleAlert aria-hidden className="mt-px size-3.5 shrink-0 text-warn" />
          <span className="min-w-0">{sensitiveNotice}</span>
        </div>
      )}
      {body && (
        <div data-slot="file-preview-body" className="min-w-0">
          {body}
        </div>
      )}
      <div data-slot="file-preview-actions" className="flex min-w-0 flex-wrap gap-1.5">
        {entry.kind === "text" &&
          textEditing &&
          (editing ? (
            <>
              <Button size="sm" variant="primary" loading={textEditing.saving} onClick={textEditing.onSave}>
                {copy.save}
              </Button>
              <Button size="sm" disabled={textEditing.saving} onClick={textEditing.onCancel}>
                {copy.cancel}
              </Button>
            </>
          ) : (
            <Button size="sm" disabled={loading} onClick={textEditing.onEdit}>
              <Pencil aria-hidden />
              <span className="truncate">{copy.edit}</span>
            </Button>
          ))}
        {entry.kind !== "folder" && onDownload && (
          <Button size="sm" onClick={onDownload}>
            <Download aria-hidden />
            <span className="truncate">{copy.download}</span>
          </Button>
        )}
        {onCopyTo && (
          <Button size="sm" onClick={onCopyTo}>
            <Copy aria-hidden />
            <span className="truncate">{copy.copyTo}</span>
          </Button>
        )}
        {actions}
      </div>
      <KeyValueList className="rounded-xl bg-surface p-3 shadow-raise">
        {location !== undefined && <KeyValueRow label={copy.where} value={location} mono />}
        <KeyValueRow
          label={copy.modified}
          value={formatDate ? formatDate(entry.modifiedAt) : formatModified(entry.modifiedAt, { now, offsetMinutes })}
        />
        {madeBy && <KeyValueRow label={copy.madeBy} value={madeBy} />}
        {agentAccess !== undefined && <KeyValueRow label={copy.agents} value={agentAccess} />}
      </KeyValueList>
    </div>
  )
}

export { FilePreview }
