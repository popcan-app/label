import { Check, CircleAlert, GitBranch, Upload } from "lucide-react"
import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Field } from "../field"
import { Textarea } from "../textarea"
import { GitStatusMark } from "./git-status-mark"
import { aheadBehindText, keepFirst, type GitFileStatus } from "./skills-format"

export interface GitChange {
  path: string
  status: GitFileStatus
}

export interface GitPanelLabels {
  changes: string
  message: string
  messagePlaceholder: string
  commit: string
  push: string
  noChanges: string
  noMessage: string
  nothingToPush: string
}

const defaultLabels: GitPanelLabels = {
  changes: "Changes",
  message: "Commit message",
  messagePlaceholder: "Commit message",
  commit: "Commit",
  push: "Push",
  noChanges: "Nothing to commit",
  noMessage: "Write a commit message to commit",
  nothingToPush: "Nothing to push",
}

export interface GitPanelProps extends Omit<ComponentProps<"section">, "children"> {
  branch: string
  ahead?: number
  behind?: number
  changes: readonly GitChange[]
  message: string
  onMessageChange: (message: string) => void
  onCommit: () => void
  onPush: () => void
  committing?: boolean
  pushing?: boolean
  disabled?: boolean
  error?: ReactNode
  labels?: Partial<GitPanelLabels>
  syncText?: (ahead: number, behind: number) => string
  statusLabels?: Partial<Record<GitFileStatus, string>>
  onOpenChange?: (path: string) => void
  maxItems?: number
  moreItems?: (count: number) => string
}

function defaultMore(count: number) {
  return count === 1 ? "1 more file" : `${count} more files`
}

function GitPanel({
  branch,
  ahead = 0,
  behind = 0,
  changes,
  message,
  onMessageChange,
  onCommit,
  onPush,
  committing = false,
  pushing = false,
  disabled = false,
  error,
  labels: labelOverrides,
  syncText = aheadBehindText,
  statusLabels,
  onOpenChange,
  maxItems = 200,
  moreItems = defaultMore,
  className,
  ...props
}: GitPanelProps) {
  const labels = { ...defaultLabels, ...labelOverrides }
  const titleId = useId()
  const reasonId = useId()
  const { shown, hidden } = keepFirst(changes, maxItems)
  const commitReason = changes.length === 0 ? labels.noChanges : message.trim() === "" ? labels.noMessage : null
  const pushReason = ahead > 0 ? null : labels.nothingToPush
  const busy = committing || pushing
  const hasError = error !== undefined && error !== null && error !== false && error !== ""

  return (
    <section
      data-slot="git-panel"
      aria-labelledby={titleId}
      aria-busy={busy || undefined}
      className={cn("grid min-w-0 gap-3", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <GitBranch aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <h2 id={titleId} dir="auto" className="min-w-0 truncate font-mono text-xs font-semibold" title={branch}>
          {branch}
        </h2>
        <span className="ms-auto shrink-0 text-xs text-muted-foreground tabular-nums">{syncText(ahead, behind)}</span>
      </div>

      <div className="grid min-w-0 gap-1">
        <h3 className="text-xs font-semibold text-muted-foreground">
          {labels.changes} <span className="tabular-nums">({changes.length})</span>
        </h3>
        {changes.length === 0 ? (
          <p className="text-sm text-muted-foreground">{labels.noChanges}</p>
        ) : (
          <ul aria-label={labels.changes} className="grid min-w-0 gap-px rounded-lg bg-surface p-1 shadow-raise">
            {shown.map((change) => {
              const content = (
                <>
                  <span dir="auto" className="min-w-0 flex-1 truncate text-start font-mono text-xs" title={change.path}>
                    {change.path}
                  </span>
                  <GitStatusMark status={change.status} label={statusLabels?.[change.status]} />
                </>
              )
              const row = "flex min-h-7 w-full min-w-0 items-center gap-2 rounded-md px-2"
              return (
                <li key={change.path} data-slot="git-panel-change" data-status={change.status} className="min-w-0">
                  {onOpenChange ? (
                    <button
                      type="button"
                      className={cn(
                        row,
                        "outline-none not-disabled:hover:bg-hover focus-visible:outline-2 focus-visible:outline-ring",
                      )}
                      onClick={() => onOpenChange(change.path)}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className={row}>{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {hidden > 0 && <p className="text-2xs text-muted-foreground tabular-nums">{moreItems(hidden)}</p>}
      </div>

      <Field label={labels.message} hideLabel disabled={disabled || committing}>
        <Textarea
          data-slot="git-panel-message"
          value={message}
          placeholder={labels.messagePlaceholder}
          maxLength={2000}
          rows={2}
          onChange={(event) => onMessageChange(event.currentTarget.value)}
        />
      </Field>

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button
          variant="primary"
          loading={committing}
          disabled={disabled || commitReason !== null || pushing}
          aria-describedby={commitReason && changes.length > 0 ? reasonId : undefined}
          onClick={onCommit}
        >
          {committing ? null : <Check aria-hidden />}
          <span className="truncate">{labels.commit}</span>
        </Button>
        <Button
          loading={pushing}
          disabled={disabled || pushReason !== null || committing}
          title={pushReason ?? undefined}
          onClick={onPush}
        >
          {pushing ? null : <Upload aria-hidden />}
          <span className="truncate">{labels.push}</span>
        </Button>
      </div>
      <div aria-live="polite" className="grid min-w-0 gap-1 empty:sr-only">
        {commitReason && changes.length > 0 && (
          <p id={reasonId} className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
            {commitReason}
          </p>
        )}
        {hasError && (
          <p
            data-slot="git-panel-error"
            className="flex min-w-0 items-start gap-1 text-xs text-danger [overflow-wrap:anywhere] [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <CircleAlert aria-hidden />
            <span className="min-w-0">{error}</span>
          </p>
        )}
      </div>
    </section>
  )
}

export { GitPanel }
