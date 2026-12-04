import { Search } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../lib/utils"
import { Kbd } from "./kbd"

export interface ToolbarProps extends Omit<ComponentProps<"header">, "title"> {
  title: ReactNode
  subtitle?: ReactNode
  leading?: ReactNode
  tabs?: ReactNode
  actions?: ReactNode
}

function Toolbar({ title, subtitle, leading, tabs, actions, className, ...props }: ToolbarProps) {
  return (
    <header
      data-slot="toolbar"
      className={cn(
        "flex min-h-12 min-w-0 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-3 py-1.5",
        className,
      )}
      {...props}
    >
      {leading && <div className="flex shrink-0 items-center gap-1">{leading}</div>}
      <div data-slot="toolbar-title" className="grid max-w-full min-w-0 shrink">
        <h1 className="truncate text-base font-semibold" dir="auto">
          {title}
        </h1>
        {subtitle && (
          <p className="truncate text-xs text-muted-foreground" dir="auto">
            {subtitle}
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-center">{tabs}</div>
      {actions && (
        <div data-slot="toolbar-actions" className="flex max-w-full min-w-0 flex-wrap items-center gap-1">
          {actions}
        </div>
      )}
    </header>
  )
}

export interface SearchTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  label?: string
  shortcut?: string
}

function SearchTrigger({ label = "Search", shortcut, className, ...props }: SearchTriggerProps) {
  return (
    <button
      type="button"
      data-slot="search-trigger"
      aria-keyshortcuts={shortcut}
      className={cn(
        "inline-flex min-h-7 max-w-full min-w-0 items-center gap-2 rounded-md bg-muted px-2.5 text-sm text-muted-foreground not-disabled:hover:bg-selected not-disabled:hover:text-foreground disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      <Search aria-hidden />
      <span className="min-w-0 flex-1 truncate text-start">{label}</span>
      {shortcut && <Kbd aria-hidden>{shortcut}</Kbd>}
    </button>
  )
}

export { SearchTrigger, Toolbar }
