import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { KeyValueGrid, type KeyValueGridItem } from "../data-display/key-value-grid"
import type { TaskStatus } from "./task-format"
import { TaskKindIcon, TaskKindTag, type TaskKind } from "./task-kind"
import { TaskStatusPill } from "./task-status"

export interface TaskDetailProps extends Omit<ComponentProps<"section">, "title"> {
  name: string
  kind: TaskKind
  kindLabel?: string
  status?: TaskStatus
  statusLabel?: string
  tags?: ReactNode
  actions?: ReactNode
  facts?: readonly KeyValueGridItem[]
  factsLabel?: string
}

function TaskDetail({
  name,
  kind,
  kindLabel,
  status,
  statusLabel,
  tags,
  actions,
  facts,
  factsLabel,
  className,
  children,
  ...props
}: TaskDetailProps) {
  const titleId = useId()
  const factsId = useId()
  return (
    <section
      data-slot="task-detail"
      data-kind={kind}
      aria-labelledby={titleId}
      className={cn("grid min-w-0 content-start gap-4", className)}
      {...props}
    >
      <header data-slot="task-detail-header" className="flex min-w-0 flex-wrap items-start gap-3">
        <TaskKindIcon kind={kind} size="lg" />
        <div className="grid min-w-0 flex-1 basis-48 gap-1">
          <h2 id={titleId} className="truncate text-base font-semibold" title={name} dir="auto">
            {name}
          </h2>
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            <TaskKindTag kind={kind} label={kindLabel} />
            {status && <TaskStatusPill status={status} label={statusLabel} size="md" />}
            {tags}
          </div>
        </div>
        {actions && (
          <div data-slot="task-detail-actions" className="flex max-w-full min-w-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
      </header>
      {facts && facts.length > 0 && (
        <div data-slot="task-detail-facts" className="grid min-w-0 gap-1.5">
          {factsLabel && (
            <h3 id={factsId} className="min-w-0 text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
              {factsLabel}
            </h3>
          )}
          <KeyValueGrid
            items={facts}
            aria-labelledby={factsLabel ? factsId : undefined}
            className="rounded-xl bg-surface p-3 shadow-raise"
          />
        </div>
      )}
      {children}
    </section>
  )
}

export { TaskDetail }
