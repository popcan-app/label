import { ChevronDown } from "lucide-react"
import { motion } from "motion/react"
import { Children, useId, type ComponentProps, type ReactNode } from "react"
import { useControllable } from "../../lib/use-controllable"
import { cn } from "../../lib/utils"
import { spring } from "../../motion/tokens"
import { capLeading } from "./activity-format"

const defaultMore = (count: number) => (count === 1 ? "1 more working" : `${count} more working`)
const defaultOverflow = (count: number) => (count === 1 ? "1 more not shown" : `${count} more not shown`)

export interface LiveRunStackProps extends ComponentProps<"div"> {
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  maxItems?: number
  moreLabel?: (count: number) => string
  lessLabel?: string
  overflowLabel?: (count: number) => string
  preview?: ReactNode
}

function LiveRunStack({
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  maxItems = 6,
  moreLabel = defaultMore,
  lessLabel = "Show less",
  overflowLabel = defaultOverflow,
  preview,
  className,
  children,
  ...props
}: LiveRunStackProps) {
  const listId = useId()
  const [open, setOpen] = useControllable(expanded, defaultExpanded, onExpandedChange)
  const items = Children.toArray(children)
  const { shown, hidden } = capLeading(items, maxItems, 6)
  const rest = shown.length - 1
  const stacked = !open && rest > 0
  const layers = Math.min(2, rest)

  return (
    <div
      data-slot="live-run-stack"
      data-state={open ? "open" : "closed"}
      className={cn("grid min-w-0 gap-1.5", className)}
      {...props}
    >
      <div id={listId} data-slot="live-run-stack-list" className="grid min-w-0 gap-2">
        {stacked ? (
          <div className="relative grid min-w-0">
            <div className="relative z-10 min-w-0">{shown[0]}</div>
            {layers > 0 && (
              <span
                aria-hidden
                data-slot="live-run-stack-layer"
                className="relative z-0 mx-3 -mt-2 min-h-3 rounded-b-xl bg-surface/80 shadow-raise"
              />
            )}
            {layers > 1 && (
              <span
                aria-hidden
                data-slot="live-run-stack-layer"
                className="relative z-0 mx-6 -mt-2 min-h-3 rounded-b-xl bg-surface/60 shadow-raise"
              />
            )}
          </div>
        ) : (
          shown
        )}
        {open && hidden > 0 && (
          <p
            data-slot="live-run-stack-overflow"
            className="min-w-0 truncate px-1.5 text-2xs text-muted-foreground tabular-nums"
          >
            {overflowLabel(hidden)}
          </p>
        )}
      </div>
      {rest > 0 && (
        <button
          type="button"
          data-slot="live-run-stack-toggle"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
          className="flex min-h-7 w-full min-w-0 items-center gap-2 rounded-md px-1.5 text-start text-2xs font-medium text-muted-foreground outline-none not-disabled:hover:bg-hover not-disabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {!open && preview && (
            <span aria-hidden className="flex shrink-0 items-center">
              {preview}
            </span>
          )}
          <span className="min-w-0 flex-1 truncate tabular-nums">{open ? lessLabel : moreLabel(rest + hidden)}</span>
          <motion.span
            aria-hidden
            initial={false}
            animate={{ rotate: open ? 180 : 0 }}
            transition={spring.ui}
            className="grid shrink-0 place-items-center [&_svg]:size-3.5"
          >
            <ChevronDown />
          </motion.span>
        </button>
      )}
    </div>
  )
}

export { LiveRunStack }
