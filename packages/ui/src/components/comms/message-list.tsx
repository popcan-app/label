import { Inbox, Paperclip } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Empty } from "../empty"
import { LoadError } from "../load-error"
import { Skeleton } from "../skeleton"
import { previewText } from "./comms-format"
import { moveListFocus } from "./list-focus"
import { LoadMore } from "./load-more"

export interface MailMessageSummary {
  id: string
  from: string
  fromAddress?: string
  subject: string
  preview?: string
  time: string
  dateTime?: string
  unread?: boolean
  attachments?: number
  badge?: ReactNode
}

export type MessageListState = "ready" | "loading" | "error"

export interface MessageListProps extends Omit<ComponentProps<"div">, "onSelect"> {
  label: string
  messages: readonly MailMessageSummary[]
  selectedId?: string
  onSelect?: (id: string) => void
  state?: MessageListState
  error?: ReactNode
  onRetry?: () => void
  emptyTitle?: ReactNode
  emptyDescription?: ReactNode
  hasMore?: boolean
  onLoadMore?: () => void
  loadingMore?: boolean
  loadMoreLabel?: string
  summary?: string
  unreadLabel?: string
  noSubjectLabel?: string
  loadingLabel?: string
  attachmentsLabel?: (count: number) => string
  maxItems?: number
}

const itemSelector = '[data-slot="message-list-item"]'

const inboxIcon = <Inbox />

function defaultAttachmentsLabel(count: number): string {
  return count === 1 ? "1 attachment" : `${count} attachments`
}

interface ItemProps {
  message: MailMessageSummary
  selected: boolean
  onSelect?: (id: string) => void
  unreadLabel: string
  noSubjectLabel: string
  attachmentsLabel: (count: number) => string
}

function MessageListItem({ message, selected, onSelect, unreadLabel, noSubjectLabel, attachmentsLabel }: ItemProps) {
  const subject = previewText(message.subject, 300) || noSubjectLabel
  const preview = message.preview ? previewText(message.preview, 300) : ""
  const attachments = Math.max(0, Math.floor(message.attachments ?? 0))
  const from = previewText(message.from, 200)
  const address = message.fromAddress ? previewText(message.fromAddress, 254) : ""
  return (
    <li className="min-w-0">
      <button
        type="button"
        data-slot="message-list-item"
        data-unread={message.unread || undefined}
        aria-current={selected ? "true" : undefined}
        onClick={onSelect ? () => onSelect(message.id) : undefined}
        className="flex w-full min-w-0 items-start gap-2.5 rounded-lg px-3 py-2.5 text-start outline-none not-disabled:hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring aria-[current=true]:bg-selected"
      >
        <span aria-hidden className="mt-1.5 flex size-2 shrink-0 items-center justify-center">
          {message.unread && <span className="size-2 rounded-full bg-primary" />}
        </span>
        <span className="grid min-w-0 flex-1 gap-px">
          <span className="flex min-w-0 items-baseline gap-2">
            <span
              dir="auto"
              title={address ? `${from} <${address}>` : from}
              className={cn("min-w-0 flex-1 truncate text-sm", message.unread ? "font-semibold" : "font-medium")}
            >
              {from}
            </span>
            <time
              dateTime={message.dateTime}
              className="shrink-0 text-2xs whitespace-nowrap text-muted-foreground tabular-nums"
            >
              {message.time}
            </time>
          </span>
          <span
            dir="auto"
            title={subject}
            className={cn("min-w-0 truncate text-sm", message.unread && "font-semibold")}
          >
            {subject}
          </span>
          {preview && (
            <span dir="auto" className="line-clamp-2 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
              {preview}
            </span>
          )}
          {(attachments > 0 || message.badge || message.unread) && (
            <span className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 empty:hidden">
              {message.unread && <span className="sr-only">{unreadLabel}</span>}
              {attachments > 0 && (
                <span
                  data-slot="message-list-attachments"
                  title={attachmentsLabel(attachments)}
                  className="inline-flex items-center gap-0.5 text-2xs text-muted-foreground tabular-nums [&_svg]:size-3"
                >
                  <Paperclip aria-hidden />
                  <span className="sr-only">{attachmentsLabel(attachments)}</span>
                  <span aria-hidden>{attachments}</span>
                </span>
              )}
              {message.badge}
            </span>
          )}
        </span>
      </button>
    </li>
  )
}

function LoadingRows({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-1 px-3 py-2">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="grid gap-1.5 py-2 ps-4.5">
          <Skeleton className="w-2/5" />
          <Skeleton className="w-4/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      ))}
    </div>
  )
}

function MessageList({
  label,
  messages,
  selectedId,
  onSelect,
  state = "ready",
  error,
  onRetry,
  emptyTitle = "No messages",
  emptyDescription,
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  loadMoreLabel,
  summary,
  unreadLabel = "Unread",
  noSubjectLabel = "(no subject)",
  loadingLabel = "Loading",
  attachmentsLabel = defaultAttachmentsLabel,
  maxItems = 200,
  className,
  ...props
}: MessageListProps) {
  const shown = messages.slice(0, Math.max(0, Math.floor(maxItems)))
  return (
    <div
      data-slot="message-list"
      data-state={state}
      aria-busy={state === "loading" || loadingMore || undefined}
      className={cn("grid min-w-0 content-start", className)}
      {...props}
    >
      {state === "loading" ? (
        <LoadingRows label={loadingLabel} />
      ) : state === "error" ? (
        <LoadError description={error} onRetry={onRetry} />
      ) : shown.length === 0 ? (
        <Empty icon={inboxIcon} title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          <ul
            aria-label={label}
            className="grid min-w-0 gap-px p-1"
            onKeyDown={(event) => moveListFocus(event, itemSelector)}
          >
            {shown.map((message) => (
              <MessageListItem
                key={message.id}
                message={message}
                selected={message.id === selectedId}
                onSelect={onSelect}
                unreadLabel={unreadLabel}
                noSubjectLabel={noSubjectLabel}
                attachmentsLabel={attachmentsLabel}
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

export { MessageList }
