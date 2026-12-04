import { Ban, Bot, Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { IconButton } from "../button"
import { Empty } from "../empty"
import { LoadError } from "../load-error"
import { Skeleton } from "../skeleton"
import { formatDuration, previewText } from "./comms-format"
import { LoadMore } from "./load-more"

export type CallDirection = "incoming" | "outgoing" | "missed" | "blocked"

export interface CallEntry {
  id: string
  name: string
  number?: string
  direction: CallDirection
  time: string
  dateTime?: string
  durationSeconds?: number
  line?: ReactNode
  note?: string
  voicemail?: ReactNode
}

const directionStyles: Record<CallDirection, { icon: ReactNode; className: string }> = {
  incoming: { icon: <PhoneIncoming />, className: "bg-ok-soft text-ok" },
  outgoing: { icon: <PhoneOutgoing />, className: "bg-primary-soft text-primary" },
  missed: { icon: <PhoneMissed />, className: "bg-danger-soft text-danger" },
  blocked: { icon: <Ban />, className: "bg-muted text-muted-foreground" },
}

export const defaultDirectionLabels: Record<CallDirection, string> = {
  incoming: "Incoming",
  outgoing: "Outgoing",
  missed: "Missed",
  blocked: "Blocked",
}

const phoneIcon = <Phone />

export type CallListState = "ready" | "loading" | "error"

export interface CallListProps extends Omit<ComponentProps<"div">, "children"> {
  label: string
  calls: readonly CallEntry[]
  onCallBack?: (id: string) => void
  state?: CallListState
  error?: ReactNode
  onRetry?: () => void
  emptyTitle?: ReactNode
  emptyDescription?: ReactNode
  hasMore?: boolean
  onLoadMore?: () => void
  loadingMore?: boolean
  loadMoreLabel?: string
  summary?: string
  directionLabels?: Partial<Record<CallDirection, string>>
  callBackLabel?: (name: string) => string
  loadingLabel?: string
  maxItems?: number
}

function defaultCallBackLabel(name: string): string {
  return `Call ${name}`
}

export function callMeta(
  call: Pick<CallEntry, "number" | "direction" | "durationSeconds">,
  labels: Record<CallDirection, string>,
): string {
  const parts = [labels[call.direction]]
  if (call.durationSeconds !== undefined && call.durationSeconds > 0) parts.push(formatDuration(call.durationSeconds))
  return parts.join(" · ")
}

function CallRow({
  call,
  labels,
  onCallBack,
  callBackLabel,
}: {
  call: CallEntry
  labels: Record<CallDirection, string>
  onCallBack?: (id: string) => void
  callBackLabel: (name: string) => string
}) {
  const style = directionStyles[call.direction]
  const number = call.number ? previewText(call.number, 64) : ""
  const name = previewText(call.name, 200) || number
  return (
    <li
      data-slot="call-list-item"
      data-direction={call.direction}
      className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2.5 gap-y-2 rounded-lg px-3 py-2.5"
    >
      <span
        aria-hidden
        className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-full [&_svg]:size-3.5", style.className)}
      >
        {style.icon}
      </span>
      <div className="grid min-w-0 gap-px">
        <div className="flex min-w-0 items-baseline gap-2">
          <span
            dir="auto"
            title={name}
            className={cn("min-w-0 flex-1 truncate text-sm font-medium", call.direction === "missed" && "text-danger")}
          >
            {name}
          </span>
          <time
            dateTime={call.dateTime}
            className="shrink-0 text-2xs whitespace-nowrap text-muted-foreground tabular-nums"
          >
            {call.time}
          </time>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
          {number && number !== name && (
            <span dir="ltr" className="min-w-0 truncate font-mono tabular-nums" title={number}>
              {number}
            </span>
          )}
          <span data-slot="call-list-direction" className="shrink-0 tabular-nums">
            {callMeta(call, labels)}
          </span>
          {call.line}
        </div>
      </div>
      {onCallBack && call.direction !== "blocked" ? (
        <IconButton size="sm" label={callBackLabel(name)} onClick={() => onCallBack(call.id)}>
          {phoneIcon}
        </IconButton>
      ) : (
        <span />
      )}
      {(call.voicemail || call.note) && (
        <div className="col-start-2 col-end-4 grid min-w-0 gap-1.5">
          {call.voicemail}
          {call.note && (
            <p
              data-slot="call-list-note"
              dir="auto"
              className="flex min-w-0 items-start gap-1.5 text-xs text-agent [overflow-wrap:anywhere] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
            >
              <Bot aria-hidden />
              <span className="min-w-0">{previewText(call.note, 500)}</span>
            </p>
          )}
        </div>
      )}
    </li>
  )
}

function CallList({
  label,
  calls,
  onCallBack,
  state = "ready",
  error,
  onRetry,
  emptyTitle = "No calls",
  emptyDescription,
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  loadMoreLabel,
  summary,
  directionLabels,
  callBackLabel = defaultCallBackLabel,
  loadingLabel = "Loading",
  maxItems = 200,
  className,
  ...props
}: CallListProps) {
  const labels = { ...defaultDirectionLabels, ...directionLabels }
  const shown = calls.slice(0, Math.max(0, Math.floor(maxItems)))
  return (
    <div
      data-slot="call-list"
      data-state={state}
      aria-busy={state === "loading" || loadingMore || undefined}
      className={cn("grid min-w-0 content-start", className)}
      {...props}
    >
      {state === "loading" ? (
        <div role="status" aria-label={loadingLabel} className="grid gap-1 p-1">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-2.5 px-3 py-2.5">
              <Skeleton className="size-7 rounded-full" />
              <div className="grid flex-1 gap-1.5">
                <Skeleton className="w-2/5" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : state === "error" ? (
        <LoadError description={error} onRetry={onRetry} />
      ) : shown.length === 0 ? (
        <Empty icon={phoneIcon} title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          <ul aria-label={label} className="grid min-w-0 gap-px p-1">
            {shown.map((call) => (
              <CallRow
                key={call.id}
                call={call}
                labels={labels}
                onCallBack={onCallBack}
                callBackLabel={callBackLabel}
              />
            ))}
          </ul>
          <LoadMore
            hasMore={hasMore}
            onLoadMore={onLoadMore}
            loading={loadingMore}
            label={loadMoreLabel}
            summary={summary}
          />
        </>
      )}
    </div>
  )
}

export { CallList }
