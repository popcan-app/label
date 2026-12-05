import { MailAccountDot, cn, type MailAccent } from "@popcan/ui"
import { Bot } from "lucide-react"
import type { ReactNode } from "react"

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
