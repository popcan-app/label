import type { ComponentProps } from "react"
import { cn } from "../lib/utils"

const statuses = {
  ok: "bg-ok",
  busy: "bg-agent",
  warn: "bg-warn",
  error: "bg-danger",
  off: "bg-transparent inset-ring-[1.5px] inset-ring-muted-foreground",
} as const

export type Status = keyof typeof statuses

export interface StatusDotProps extends Omit<ComponentProps<"span">, "children"> {
  status: Status
  label: string | null
}

function StatusDot({ status, label, className, ...props }: StatusDotProps) {
  return (
    <span
      data-slot="status-dot"
      data-status={status}
      role={label === null ? undefined : "img"}
      aria-label={label ?? undefined}
      aria-hidden={label === null || undefined}
      title={label ?? undefined}
      className={cn("relative inline-block size-2 shrink-0 rounded-full", statuses[status], className)}
      {...props}
    >
      {status === "busy" && (
        <span className="absolute inset-0 rounded-full bg-agent opacity-60 motion-safe:animate-ping" />
      )}
    </span>
  )
}

export { StatusDot }
