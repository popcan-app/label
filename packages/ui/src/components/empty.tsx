import type { ComponentProps, ReactNode } from "react"
import { cn } from "../lib/utils"

export interface EmptyProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
}

function Empty({ icon, title, description, action, className, children, ...props }: EmptyProps) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "mx-auto grid max-w-sm min-w-0 justify-items-center gap-1.5 px-4 py-8 text-center [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden
          className="mb-1 grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground [&_svg]:size-5"
        >
          {icon}
        </span>
      )}
      <p data-slot="empty-title" className="min-w-0 text-base font-medium">
        {title}
      </p>
      {description && (
        <p data-slot="empty-description" className="min-w-0 text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-2 flex max-w-full flex-wrap justify-center gap-2">{action}</div>}
      {children}
    </div>
  )
}

export { Empty }
