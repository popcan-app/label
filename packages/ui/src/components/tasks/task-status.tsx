import { Ban, Check, CircleDashed, Clock, Hand, SkipForward, X } from "lucide-react"
import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { Pill } from "../tag"
import { defaultTaskStatusLabels, type TaskStatus } from "./task-format"

const tones = {
  queued: "neutral",
  running: "agent",
  waiting: "warn",
  done: "ok",
  failed: "danger",
  cancelled: "outline",
  skipped: "neutral",
} as const

const icons = {
  queued: Clock,
  waiting: Hand,
  done: Check,
  failed: X,
  cancelled: Ban,
  skipped: SkipForward,
} as const

export interface TaskStatusPillProps extends Omit<ComponentProps<"span">, "children"> {
  status: TaskStatus
  label?: string
  size?: "sm" | "md"
}

function TaskStatusPill({ status, label, size = "sm", className, ...props }: TaskStatusPillProps) {
  const text = label ?? defaultTaskStatusLabels[status] ?? status
  const Icon = status === "running" ? null : (icons[status] ?? CircleDashed)
  return (
    <Pill
      data-slot="task-status-pill"
      data-status={status}
      tone={tones[status] ?? "neutral"}
      size={size}
      className={cn("max-w-full", className)}
      {...props}
    >
      {Icon ? (
        <Icon aria-hidden />
      ) : (
        <span aria-hidden className="relative inline-block size-1.5 shrink-0 rounded-full bg-agent">
          <span className="absolute inset-0 rounded-full bg-agent opacity-60 motion-safe:animate-ping" />
        </span>
      )}
      <span className="min-w-0 truncate" title={text}>
        {text}
      </span>
    </Pill>
  )
}

export { TaskStatusPill }
