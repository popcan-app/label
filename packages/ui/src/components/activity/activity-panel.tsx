import { ChevronDown } from "lucide-react"
import { motion } from "motion/react"
import { Children, useId, type ComponentProps, type ReactNode } from "react"
import { useControllable } from "../../lib/use-controllable"
import { cn } from "../../lib/utils"
import { Collapse } from "../../motion/collapse"
import { spring } from "../../motion/tokens"
import {
  capLeading,
  summarizeActivity,
  totalActivity,
  type ActivityCounts,
  type ActivitySummaryLabels,
} from "./activity-format"

export interface ActivityPanelProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode
  counts: ActivityCounts
  summaryLabels?: Partial<ActivitySummaryLabels>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  emptyTitle?: ReactNode
  emptyDescription?: ReactNode
}

function ActivityPanel({
  title = "Activity",
  counts,
  summaryLabels,
  open,
  defaultOpen = true,
  onOpenChange,
  emptyTitle = "No activity",
  emptyDescription,
  className,
  children,
  ...props
}: ActivityPanelProps) {
  const titleId = useId()
  const bodyId = useId()
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange)
  const summary = summarizeActivity(counts, summaryLabels)
  const empty = totalActivity(counts) === 0

  return (
    <section
      data-slot="activity-panel"
      data-state={isOpen ? "open" : "closed"}
      aria-labelledby={titleId}
      className={cn("grid min-w-0 content-start", className)}
      {...props}
    >
      <header
        data-slot="activity-panel-header"
        className="sticky top-0 z-10 -mx-2 flex min-w-0 items-center gap-2 bg-sidebar/85 px-2 py-1.5 backdrop-blur-sm"
      >
        <h2 id={titleId} className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={isOpen ? bodyId : undefined}
            onClick={() => setOpen(!isOpen)}
            className="flex min-h-6 w-full min-w-0 items-center gap-1 rounded-md px-1 text-start text-xs font-semibold outline-none not-disabled:hover:bg-hover focus-visible:outline-2 focus-visible:outline-ring"
          >
            <motion.span
              aria-hidden
              initial={false}
              animate={{ rotate: isOpen ? 0 : -90 }}
              transition={spring.ui}
              className="grid shrink-0 place-items-center text-muted-foreground rtl:-scale-x-100 [&_svg]:size-3.5"
            >
              <ChevronDown />
            </motion.span>
            <span className="min-w-0 truncate">{title}</span>
          </button>
        </h2>
        <span
          data-slot="activity-panel-summary"
          role="status"
          className="min-w-0 shrink truncate text-2xs text-muted-foreground tabular-nums"
          title={summary || undefined}
        >
          {summary}
        </span>
      </header>
      <Collapse open={isOpen} id={bodyId}>
        <div data-slot="activity-panel-body" className="grid min-w-0 gap-2 pt-2">
          {empty && (
            <div
              data-slot="activity-panel-empty"
              className="grid min-w-0 gap-0.5 px-1.5 py-2 text-xs [overflow-wrap:anywhere]"
            >
              <p className="min-w-0 font-medium text-muted-foreground">{emptyTitle}</p>
              {emptyDescription && <p className="min-w-0 text-2xs text-muted-foreground">{emptyDescription}</p>}
            </div>
          )}
          {children}
        </div>
      </Collapse>
    </section>
  )
}

const defaultMore = (count: number) => `${count} more`

export interface ActivitySectionProps extends Omit<ComponentProps<"div">, "title"> {
  label?: ReactNode
  maxItems?: number
  moreLabel?: (count: number) => string
  onShowAll?: () => void
}

function ActivitySection({
  label,
  maxItems = 5,
  moreLabel = defaultMore,
  onShowAll,
  className,
  children,
  ...props
}: ActivitySectionProps) {
  const labelId = useId()
  const { shown, hidden } = capLeading(Children.toArray(children), maxItems, 5)
  if (shown.length === 0) return null
  return (
    <div data-slot="activity-section" className={cn("grid min-w-0 gap-px", className)} {...props}>
      {label && (
        <p id={labelId} className="min-h-6 min-w-0 truncate px-1.5 pt-1 text-2xs font-semibold text-muted-foreground">
          {label}
        </p>
      )}
      <ul aria-labelledby={label ? labelId : undefined} className="grid min-w-0 gap-px">
        {shown}
      </ul>
      {hidden > 0 &&
        (onShowAll ? (
          <button
            type="button"
            data-slot="activity-section-more"
            onClick={onShowAll}
            className="flex min-h-6 min-w-0 items-center rounded-md px-1.5 text-start text-2xs font-medium text-muted-foreground outline-none not-disabled:hover:bg-hover not-disabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="min-w-0 truncate tabular-nums">{moreLabel(hidden)}</span>
          </button>
        ) : (
          <p
            data-slot="activity-section-more"
            className="min-w-0 truncate px-1.5 text-2xs text-muted-foreground tabular-nums"
          >
            {moreLabel(hidden)}
          </p>
        ))}
    </div>
  )
}

export { ActivityPanel, ActivitySection }
