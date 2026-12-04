import { Table2 } from "lucide-react"
import { ToggleGroup } from "radix-ui"
import { useState, type ComponentProps } from "react"
import { useControllable } from "../../lib/use-controllable"
import { cn } from "../../lib/utils"
import { formatCount } from "../data-display/table"

export interface TableChip {
  name: string
  rowCount?: number
}

export interface TableChipsProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  label: string
  tables: readonly TableChip[]
  value?: string
  defaultValue?: string
  onValueChange?: (name: string) => void
  limit?: number
  moreText?: (hidden: number) => string
  lessText?: string
}

const hardLimit = 1000

function defaultMore(hidden: number) {
  return `+${hidden} more`
}

const chipClass =
  "inline-flex min-h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-surface px-2.5 text-sm shadow-raise outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:opacity-45 data-[state=on]:bg-primary-soft data-[state=on]:text-primary data-[state=on]:inset-ring data-[state=on]:inset-ring-ring"

function TableChips({
  label,
  tables,
  value,
  defaultValue,
  onValueChange,
  limit = 40,
  moreText = defaultMore,
  lessText = "Show less",
  className,
  ...props
}: TableChipsProps) {
  const [current, setCurrent] = useControllable(value, defaultValue ?? tables[0]?.name ?? "", onValueChange)
  const [expanded, setExpanded] = useState(false)
  const cap = Math.max(1, Math.min(hardLimit, Math.floor(Number.isFinite(limit) ? limit : 40)))
  const visible = expanded ? tables.slice(0, hardLimit) : tables.slice(0, cap)
  const hidden = tables.length - visible.length
  return (
    <div data-slot="table-chips" className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)} {...props}>
      <ToggleGroup.Root
        type="single"
        aria-label={label}
        value={current}
        onValueChange={(next) => {
          if (next) setCurrent(next)
        }}
        className="contents"
      >
        {visible.map((table) => (
          <ToggleGroup.Item
            key={table.name}
            value={table.name}
            data-slot="table-chip"
            className={chipClass}
            title={table.name}
          >
            <Table2 aria-hidden className="size-3.5 shrink-0" />
            <span className="min-w-0 truncate font-mono text-xs">{table.name}</span>
            {table.rowCount !== undefined && (
              <span className="shrink-0 text-2xs text-muted-foreground tabular-nums">
                {formatCount(table.rowCount)}
              </span>
            )}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
      {(hidden > 0 || expanded) && tables.length > cap && (
        <button
          type="button"
          data-slot="table-chips-more"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="inline-flex min-h-7 items-center rounded-full px-2.5 text-xs text-muted-foreground outline-none not-disabled:hover:bg-hover focus-visible:outline-2 focus-visible:outline-ring tabular-nums"
        >
          {expanded ? lessText : moreText(hidden)}
        </button>
      )}
    </div>
  )
}

export { TableChips }
