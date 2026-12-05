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
