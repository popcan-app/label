import { Bot } from "lucide-react"
import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Meter } from "../meter"
import { Tag } from "../tag"

export type BackendStatus = "connected" | "signin" | "signing" | "off" | "error"

export const defaultBackendStatusLabels: Record<BackendStatus, string> = {
  connected: "Connected",
  signin: "Sign in",
  signing: "Signing in",
  off: "Off",
  error: "Error",
}

const statusTones = {
  connected: "ok",
  signin: "warn",
  signing: "agent",
  off: "neutral",
  error: "danger",
} as const

export interface BackendUsage {
  value: number
  max: number
  label: string
  valueText: string
}

export interface BackendCardProps extends Omit<ComponentProps<"article">, "title"> {
  name: string
  via?: string
  status: BackendStatus
  icon?: ReactNode
  isDefault?: boolean
  defaultLabel?: string
  statusLabels?: Partial<Record<BackendStatus, string>>
  model?: string
  modelLabel?: string
  usage?: BackendUsage
  note?: ReactNode
  actions?: ReactNode
}

function BackendCard({
  name,
  via,
  status,
  icon,
  isDefault = false,
  defaultLabel = "Default",
  statusLabels,
  model,
  modelLabel = "Model",
  usage,
  note,
  actions,
  className,
  children,
  ...props
}: BackendCardProps) {
  const titleId = useId()
  const active = status === "connected"
  return (
    <article
      data-slot="backend-card"
      data-status={status}
      aria-labelledby={titleId}
      className={cn("grid min-w-0 content-start gap-2 rounded-xl bg-surface p-3 shadow-card", className)}
      {...props}
    >
      <div data-slot="backend-card-header" className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4",
            active ? "bg-agent text-agent-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {icon ?? <Bot />}
        </span>
        <div className="grid min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5">
            <h3 id={titleId} className="min-w-0 truncate text-sm font-semibold" dir="auto" title={name}>
              {name}
            </h3>
            {isDefault && (
              <Tag size="sm" tone="primary">
                {defaultLabel}
              </Tag>
            )}
          </span>
          {via && (
            <span className="min-w-0 truncate text-xs text-muted-foreground" dir="auto" title={via}>
              {via}
            </span>
          )}
        </div>
        <Tag data-slot="backend-card-status" tone={statusTones[status]}>
          {statusLabels?.[status] ?? defaultBackendStatusLabels[status]}
        </Tag>
      </div>
      {model && (
        <div className="flex min-w-0 items-center justify-between gap-3 text-xs">
          <span className="shrink-0 text-muted-foreground">{modelLabel}</span>
          <span className="min-w-0 truncate font-mono" dir="ltr" title={model}>
            {model}
          </span>
        </div>
      )}
      {usage && (
        <div data-slot="backend-card-usage" className="grid min-w-0 gap-1.5 text-xs">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <span className="min-w-0 truncate text-muted-foreground">{usage.label}</span>
            <span className="shrink-0 tabular-nums">{usage.valueText}</span>
          </div>
          <Meter
            value={usage.value}
            max={usage.max}
            label={usage.label}
            valueText={usage.valueText}
            tone="agent"
            thresholds={{ warn: 0.8, danger: 1 }}
          />
        </div>
      )}
      {note && <p className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">{note}</p>}
      {children}
      {actions && (
        <div data-slot="backend-card-actions" className="flex min-w-0 flex-wrap items-center gap-1.5 pt-1">
          {actions}
        </div>
      )}
    </article>
  )
}

export { BackendCard }
