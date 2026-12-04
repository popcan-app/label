import type { ComponentProps, ReactNode } from "react"
import { cn } from "../lib/utils"

export interface SidebarProps extends Omit<ComponentProps<"div">, "children"> {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

function Sidebar({ header, footer, className, children, ...props }: SidebarProps) {
  return (
    <div data-slot="sidebar" className={cn("flex min-h-0 flex-1 flex-col", className)} {...props}>
      {header && (
        <div data-slot="sidebar-header" className="flex min-h-11 min-w-0 shrink-0 items-center gap-2 px-3 py-2">
          {header}
        </div>
      )}
      <div data-slot="sidebar-body" className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 [scrollbar-width:thin]">
        {children}
      </div>
      {footer && (
        <div
          data-slot="sidebar-footer"
          className="flex min-w-0 shrink-0 flex-wrap items-center gap-1 border-t border-border px-2 py-1.5"
        >
          {footer}
        </div>
      )}
    </div>
  )
}

export { Sidebar }
