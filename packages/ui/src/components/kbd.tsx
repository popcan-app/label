import type { ComponentProps } from "react"
import { cn } from "../lib/utils"

export type KbdProps = ComponentProps<"kbd">

function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex min-h-4.5 min-w-4.5 shrink-0 items-center justify-center gap-0.5 rounded-xs bg-muted px-1 font-sans text-2xs font-medium text-muted-foreground tabular-nums inset-ring inset-ring-border",
        className,
      )}
      {...props}
    />
  )
}

export { Kbd }
