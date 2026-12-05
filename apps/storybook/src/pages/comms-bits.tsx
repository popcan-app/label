import {
  Button,
  CopyButton,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  IconButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  cn,
} from "@popcan/ui"
import { Bot, Ellipsis } from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"

export type CalloutTone = "ok" | "warn" | "danger" | "agent" | "primary"

const toneClass: Record<CalloutTone, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  agent: "bg-agent-soft text-agent",
  primary: "bg-primary-soft text-primary",
}

export interface CalloutAction {
  label: string
  danger?: boolean
}

const noActions: readonly CalloutAction[] = []

export function Callout({
  tone,
  icon,
  title,
  mono,
  detail,
  actions = noActions,
  copyLabel,
}: {
  tone: CalloutTone
  icon: ReactNode
  title: string
  mono?: boolean
  detail: string
  actions?: readonly CalloutAction[]
  copyLabel?: string
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl bg-surface-2 p-3 inset-ring inset-ring-border/70">
      <span
        aria-hidden
        className={cn("grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4", toneClass[tone])}
      >
        {icon}
      </span>
      <div className="grid min-w-0 flex-1 basis-40 gap-0.5">
        <div
          dir="auto"
          className={cn(
            "min-w-0 text-sm font-semibold [overflow-wrap:anywhere]",
            mono && "font-mono text-base tabular-nums",
          )}
        >
          {title}
        </div>
        <div className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">{detail}</div>
      </div>
      {(actions.length > 0 || copyLabel) && (
        <div className="flex max-w-full min-w-0 flex-wrap items-center gap-1.5">
          {actions.map((a) => (
            <Button key={a.label} size="sm" variant={a.danger ? "danger" : "secondary"} onClick={fn()}>
              {a.label}
            </Button>
          ))}
          {copyLabel && <CopyButton copyLabel={copyLabel} onClick={fn()} />}
        </div>
      )}
    </div>
  )
}

export function AgentNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex min-w-0 items-start gap-1.5 text-xs text-agent [overflow-wrap:anywhere] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
    >
      <Bot aria-hidden />
      <span className="min-w-0" dir="auto">
        {children}
      </span>
    </p>
  )
}

export function Pick({ label, value, options }: { label: string; value: string; options: readonly string[] }) {
  return (
    <Select defaultValue={value} onValueChange={fn()}>
      <SelectTrigger aria-label={label} className="w-56 max-w-full" />
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function MoreMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton size="sm" variant="ghost" label={label}>
          <Ellipsis aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}
