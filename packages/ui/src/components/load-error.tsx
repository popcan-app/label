import { CircleAlert, RotateCw } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../lib/utils"
import { Button } from "./button"

export interface LoadErrorProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode
  description?: ReactNode
  onRetry?: () => void
  retryLabel?: string
  retrying?: boolean
}

function LoadError({
  title = "Couldn't load this",
  description,
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  className,
  ...props
}: LoadErrorProps) {
  return (
    <div
      data-slot="load-error"
      role="alert"
      className={cn(
        "mx-auto grid max-w-sm min-w-0 justify-items-center gap-1.5 px-4 py-8 text-center [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="mb-1 grid size-10 place-items-center rounded-xl bg-danger-soft text-danger [&_svg]:size-5"
      >
        <CircleAlert />
      </span>
      <p className="min-w-0 text-base font-medium">{title}</p>
      {description && <p className="min-w-0 text-sm text-muted-foreground">{description}</p>}
      {onRetry && (
        <Button className="mt-2" onClick={onRetry} loading={retrying}>
          {!retrying && <RotateCw aria-hidden />}
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

export { LoadError }
