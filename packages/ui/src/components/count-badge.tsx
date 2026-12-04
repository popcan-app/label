import type { ComponentProps } from "react"
import { cn } from "../lib/utils"

const tones = {
  primary: "bg-primary text-primary-foreground",
  danger: "bg-danger text-danger-foreground",
  agent: "bg-agent text-agent-foreground",
  neutral: "bg-muted text-muted-foreground",
} as const

export interface CountBadgeProps extends Omit<ComponentProps<"span">, "children"> {
  count: number
  label: string
  max?: number
  tone?: keyof typeof tones
}

function formatCount(count: number, max: number): string | null {
  if (!Number.isFinite(count) || count <= 0) return null
  const whole = Math.floor(count)
  return whole > max ? `${max}+` : String(whole)
}

function CountBadge({ count, label, max = 99, tone = "primary", className, ...props }: CountBadgeProps) {
  const shown = formatCount(count, max)
  if (shown === null) return null
  return (
    <span
      data-slot="count-badge"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex min-h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full px-1.5 text-2xs font-semibold tabular-nums",
        tones[tone],
        className,
      )}
      {...props}
    >
      <span aria-hidden>{shown}</span>
    </span>
  )
}

export { CountBadge, formatCount }
