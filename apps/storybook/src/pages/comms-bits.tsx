import {
  Button,
  CopyButton,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  IconButton,
  MailAccountDot,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  cn,
  type MailAccent,
} from "@popcan/ui"
import { Bot, Ellipsis } from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"

export type CalloutTone = "ok" | "warn" | "danger" | "agent" | "primary"

const toneClass: Record<CalloutTone, string> = {
  ok: "bg-ok/16 text-ok",
  warn: "bg-warn/16 text-warn",
  danger: "bg-danger/16 text-danger",
  agent: "bg-agent/16 text-agent",
  primary: "bg-primary/16 text-primary",
}

const boxClass: Record<CalloutTone, string> = {
  ok: "bg-ok/8 ring-ok/25",
  warn: "bg-warn/8 ring-warn/25",
  danger: "bg-danger/8 ring-danger/25",
  agent: "bg-agent/8 ring-agent/25",
  primary: "bg-primary/8 ring-primary/25",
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
  code,
  detail,
  actions = noActions,
  copyLabel,
}: {
  tone: CalloutTone
  icon: ReactNode
  title: string
  mono?: boolean
  code?: boolean
  detail: string
  actions?: readonly CalloutAction[]
  copyLabel?: string
}) {
  return (
    <div
      className={cn(
        "squircle flex min-w-0 flex-wrap items-center gap-3 rounded-2xl px-3.5 py-3 ring-[0.5px]",
        boxClass[tone],
      )}
    >
      <span
        aria-hidden
        className={cn("squircle grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-4", toneClass[tone])}
      >
        {icon}
      </span>
      <div className="grid min-w-0 flex-1 basis-44 leading-snug">
        <div
          dir="auto"
          className={cn(
            "min-w-0 text-sm font-semibold [overflow-wrap:anywhere]",
            (mono || code) && "font-mono tabular-nums",
            code && "text-xl tracking-wider",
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

export function AgentNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-xs text-agent [overflow-wrap:anywhere] [&_svg]:size-3.5 [&_svg]:shrink-0">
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

const lineTone: Record<MailAccent, string> = {
  primary: "bg-primary/12 text-primary",
  ok: "bg-ok/12 text-ok",
  warn: "bg-warn/12 text-warn",
  agent: "bg-agent/12 text-agent",
  danger: "bg-danger/12 text-danger",
  brand: "bg-brand/12 text-brand",
}

export function LineTag({ accent, children }: { accent: MailAccent; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex max-w-35 min-w-0 shrink-0 items-center gap-1.25 rounded-full ps-1.25 pe-1.75 text-2xs leading-5 font-medium",
        lineTone[accent],
      )}
    >
      <MailAccountDot accent={accent} size="sm" />
      <span dir="auto" className="min-w-0 truncate" title={children}>
        {children}
      </span>
    </span>
  )
}
