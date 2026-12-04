import { useMemo, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { formatBytes } from "../data-display/files"
import { revealInvisibles, splitLines } from "../data-display/text"
import { Tag } from "../tag"
import {
  capText,
  cellLimits,
  hexDump,
  isBlob,
  makeTimeFormatter,
  prettyJson,
  stripBidi,
  viewCell,
  type BlobValue,
  type CellValue,
  type DataColumn,
} from "./cells"

export interface ValueViewerLabels {
  empty: string
  emptyString: string
  noPreview: string
  invalidJson: string
  clippedText: (shown: string, total: string) => string
  clippedBytes: (shown: string, total: string) => string
  clippedLines: (shown: string, total: string) => string
}

const defaultLabels: ValueViewerLabels = {
  empty: "Select a cell to see its value.",
  emptyString: "Empty string",
  noPreview: "No preview for this value.",
  invalidJson: "Not valid JSON, shown as text.",
  clippedText: (shown, total) => `Showing the first ${shown} of ${total} characters.`,
  clippedBytes: (shown, total) => `Showing the first ${shown} of ${total}.`,
  clippedLines: (shown, total) => `Showing the first ${shown} of ${total} lines.`,
}

const maxLines = 5000

export interface ValueViewerProps extends Omit<ComponentProps<"div">, "children"> {
  column?: DataColumn
  value?: CellValue
  timeZone?: string
  actions?: ReactNode
  maxChars?: number
  maxBytes?: number
  labels?: Partial<ValueViewerLabels>
}

const count = (value: number) => new Intl.NumberFormat("en-US").format(value)

function Note({ children }: { children: ReactNode }) {
  return <p className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">{children}</p>
}

function Header({ type, meta, actions }: { type: string; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <div data-slot="value-viewer-header" className="flex min-w-0 flex-wrap items-center gap-2">
      <Tag size="sm" className="font-mono">
        {type}
      </Tag>
      {meta && <span className="min-w-0 truncate text-xs text-muted-foreground tabular-nums">{meta}</span>}
      {actions && <span className="ms-auto flex shrink-0 items-center gap-1">{actions}</span>}
    </div>
  )
}

function RevealedText({ text, maxChars, labels }: { text: string; maxChars: number; labels: ValueViewerLabels }) {
  const capped = capText(text, maxChars)
  const { lines, hidden } = splitLines(capped.text, { maxLines, maxLineLength: maxChars })
  return (
    <>
      <p
        data-slot="value-viewer-text"
        dir="auto"
        className="min-w-0 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]"
      >
        {lines.map((line, index) => {
          const number = index + 1
          return (
            <span key={number} className="block min-h-5">
              {revealInvisibles(line).map((segment) =>
                segment.hidden ? (
                  <span
                    key={segment.start}
                    className="mx-px rounded-xs bg-warn-soft px-0.5 font-mono text-2xs text-warn"
                    title={segment.hidden}
                  >
                    {segment.hidden}
                  </span>
                ) : (
                  <bdi key={segment.start}>{segment.text}</bdi>
                ),
              )}
            </span>
          )
        })}
      </p>
      {capped.hidden > 0 && <Note>{labels.clippedText(count(capped.text.length), count(text.length))}</Note>}
      {hidden > 0 && <Note>{labels.clippedLines(count(lines.length), count(lines.length + hidden))}</Note>}
    </>
  )
}

function BlobBody({ blob, maxBytes, labels }: { blob: BlobValue; maxBytes: number; labels: ValueViewerLabels }) {
  const dump = useMemo(() => (blob.bytes ? hexDump(blob.bytes, { maxBytes }) : null), [blob.bytes, maxBytes])
  if (!dump || dump.rows.length === 0) return <Note>{labels.noPreview}</Note>
  return (
    <>
      <pre
        data-slot="value-viewer-hex"
        dir="ltr"
        className="min-w-0 overflow-x-auto rounded-md bg-muted p-2 font-mono text-2xs tabular-nums"
      >
        {dump.rows.map((row) => (
          <span key={row.offset} className="block whitespace-pre">
            <span className="text-muted-foreground">{row.offset}</span>
            {"  "}
            {row.hex.padEnd(47, " ")}
            {"  "}
            <span className="text-muted-foreground">{row.ascii}</span>
          </span>
        ))}
      </pre>
      {dump.hidden > 0 && (
        <Note>{labels.clippedBytes(formatBytes(dump.shown), formatBytes(dump.shown + dump.hidden))}</Note>
      )}
    </>
  )
}

function ValueViewer({
  column,
  value = null,
  timeZone = "UTC",
  actions,
  maxChars = cellLimits.text,
  maxBytes = cellLimits.hexBytes,
  labels: labelOverrides,
  className,
  ...props
}: ValueViewerProps) {
  const labels = { ...defaultLabels, ...labelOverrides }
  const formatTime = useMemo(() => makeTimeFormatter(timeZone), [timeZone])
  const json = useMemo(
    () => (column?.type === "json" && typeof value === "string" ? prettyJson(value, { maxChars }) : null),
    [column?.type, value, maxChars],
  )
  const root = cn("grid min-w-0 content-start gap-2", className)

  if (!column) {
    return (
      <div data-slot="value-viewer" data-kind="none" className={root} {...props}>
        <Note>{labels.empty}</Note>
      </div>
    )
  }

  const view = viewCell(value, column, formatTime)
  const typeName = (column.declaredType ?? column.type).toUpperCase()
  let body: ReactNode
  let header: ReactNode

  switch (view.kind) {
    case "null":
      header = <Header type={typeName} actions={actions} />
      body = (
        <Tag size="sm" className="justify-self-start font-mono italic">
          NULL
        </Tag>
      )
      break
    case "blob":
      header = <Header type="BLOB" meta={[view.size, view.mime].filter(Boolean).join(" · ")} actions={actions} />
      body = isBlob(value) ? <BlobBody blob={value} maxBytes={maxBytes} labels={labels} /> : null
      break
    case "json":
      header = (
        <Header
          type="JSON"
          meta={typeof value === "string" ? `${count(value.length)} chars` : undefined}
          actions={actions}
        />
      )
      body = json && (
        <>
          <pre
            data-slot="value-viewer-json"
            dir="ltr"
            className="min-w-0 overflow-x-auto rounded-md bg-muted p-2 font-mono text-xs whitespace-pre-wrap [overflow-wrap:anywhere]"
          >
            {stripBidi(json.text)}
          </pre>
          {!json.valid && <Note>{labels.invalidJson}</Note>}
          {json.truncated && typeof value === "string" && (
            <Note>{labels.clippedText(count(json.text.length), count(value.length))}</Note>
          )}
        </>
      )
      break
    case "time":
      header = <Header type={typeName} actions={actions} />
      body = (
        <div data-slot="value-viewer-time" className="grid min-w-0 gap-0.5">
          <span className="truncate font-mono text-sm tabular-nums">{view.raw}</span>
          <span className="truncate text-sm tabular-nums">
            {view.text} <span className="text-muted-foreground">{timeZone}</span>
          </span>
          <span className="truncate font-mono text-xs text-muted-foreground tabular-nums">{view.iso}</span>
        </div>
      )
      break
    case "number":
    case "bool":
      header = <Header type={typeName} actions={actions} />
      body = (
        <span className="min-w-0 font-mono text-sm tabular-nums [overflow-wrap:anywhere]">
          {typeof value === "string" ? capText(value, maxChars).text : view.text}
        </span>
      )
      break
    case "text":
      header = (
        <Header
          type={typeName}
          meta={typeof value === "string" ? `${count(value.length)} chars` : undefined}
          actions={actions}
        />
      )
      body =
        typeof value === "string" && value.length > 0 ? (
          <RevealedText text={value} maxChars={maxChars} labels={labels} />
        ) : (
          <span className="text-sm text-muted-foreground italic">{labels.emptyString}</span>
        )
      break
  }

  return (
    <div data-slot="value-viewer" data-kind={view.kind} className={root} {...props}>
      {header}
      {body}
    </div>
  )
}

export { ValueViewer }
