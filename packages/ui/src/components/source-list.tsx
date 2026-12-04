import { useId, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { cn } from "../lib/utils"

const itemSelector = '[data-slot="source-list-item"]:not(:disabled):not([aria-disabled="true"])'

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
  if (!keys.includes(event.key)) return
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>(itemSelector)]
  const index = items.indexOf(document.activeElement as HTMLElement)
  if (index === -1 || items.length === 0) return
  event.preventDefault()
  const last = items.length - 1
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? last
        : event.key === "ArrowDown"
          ? Math.min(last, index + 1)
          : Math.max(0, index - 1)
  items[next]?.focus()
}

export interface SourceListProps extends ComponentProps<"nav"> {
  label: string
}

function SourceList({ label, className, onKeyDown, ...props }: SourceListProps) {
  return (
    <nav
      data-slot="source-list"
      aria-label={label}
      className={cn("grid min-w-0 gap-3", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented) moveFocus(event)
      }}
      {...props}
    />
  )
}

export interface SourceListGroupProps extends Omit<ComponentProps<"div">, "title"> {
  label?: ReactNode
  action?: ReactNode
}

function SourceListGroup({ label, action, className, children, ...props }: SourceListGroupProps) {
  const labelId = useId()
  return (
    <div data-slot="source-list-group" className={cn("grid min-w-0 gap-px", className)} {...props}>
      {(label || action) && (
        <div className="flex min-h-6 min-w-0 items-center gap-1 ps-2 pe-0.5">
          {label && (
            <span id={labelId} className="min-w-0 flex-1 truncate text-2xs font-semibold text-muted-foreground">
              {label}
            </span>
          )}
          {action}
        </div>
      )}
      <ul aria-labelledby={label ? labelId : undefined} className="grid min-w-0 gap-px">
        {children}
      </ul>
    </div>
  )
}

interface ItemContent {
  icon?: ReactNode
  label: string
  description?: ReactNode
  badge?: ReactNode
  selected?: boolean
}

const itemClass =
  "flex min-h-7 w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-start text-sm outline-none not-disabled:hover:bg-hover aria-[current=page]:bg-selected aria-[current=page]:font-medium disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"

function Content({ icon, label, description, badge }: ItemContent) {
  return (
    <>
      {icon && (
        <span aria-hidden className="grid size-5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">
          {icon}
        </span>
      )}
      <span className="grid min-w-0 flex-1">
        <span className="truncate" dir="auto" title={label}>
          {label}
        </span>
        {description && <span className="truncate text-2xs text-muted-foreground">{description}</span>}
      </span>
      {badge && <span className="flex shrink-0 items-center gap-1">{badge}</span>}
    </>
  )
}

export type SourceListItemProps = ItemContent &
  (
    | ({ href: string } & Omit<ComponentProps<"a">, "children">)
    | ({ href?: undefined } & Omit<ComponentProps<"button">, "children">)
  )

function SourceListItem(props: SourceListItemProps) {
  const { icon, label, description, badge, selected = false, className, ...rest } = props
  const content = <Content icon={icon} label={label} description={description} badge={badge} />
  const shared = {
    "data-slot": "source-list-item",
    "aria-current": selected ? ("page" as const) : undefined,
    className: cn(itemClass, className),
  }
  return (
    <li className="min-w-0">
      {rest.href !== undefined ? (
        <a {...shared} {...rest}>
          {content}
        </a>
      ) : (
        <button type="button" {...shared} {...rest}>
          {content}
        </button>
      )}
    </li>
  )
}

export { SourceList, SourceListGroup, SourceListItem }
