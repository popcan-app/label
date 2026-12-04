import { Bot, Square } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { duration, spring } from "../../motion/tokens"
import { Button, IconButton } from "../button"
import { Progress } from "../meter"
import { StatusDot } from "../status-dot"
import { capItems, stepPosition } from "./activity-format"

export interface LiveRunStep {
  id: string
  label: string
  detail?: string
}

export type LiveRunStatus = "live" | "done" | "failed" | "stopped"

export interface LiveRunApp {
  name: string
  icon?: ReactNode
}

const statusTone = {
  live: { dot: "busy", text: "text-agent" },
  done: { dot: "ok", text: "text-ok" },
  failed: { dot: "error", text: "text-danger" },
  stopped: { dot: "off", text: "text-muted-foreground" },
} as const

const defaultStatusLabels: Record<LiveRunStatus, string> = {
  live: "Live",
  done: "Done",
  failed: "Failed",
  stopped: "Stopped",
}

type StepState = "done" | "now" | "failed"

function stepStateFor(index: number, last: number, status: LiveRunStatus): StepState {
  if (index < last) return "done"
  if (status === "live") return "now"
  if (status === "failed") return "failed"
  return "done"
}

const markers = {
  done: "size-1.5 bg-ok",
  now: "size-2 bg-agent ring-3 ring-agent-soft",
  failed: "size-1.5 bg-danger",
} as const

const defaultEarlier = (count: number) => (count === 1 ? "1 earlier step" : `${count} earlier steps`)
const defaultStepCount = (current: number, total: number | null) =>
  total === null ? `Step ${current}` : `Step ${current} of ${total}`

export interface LiveRunCardProps extends Omit<ComponentProps<"article">, "children"> {
  skill: string
  agent: string
  device: string
  app?: LiveRunApp
  appPrefix?: string
  steps: readonly LiveRunStep[]
  totalSteps?: number
  status?: LiveRunStatus
  maxSteps?: number
  statusLabels?: Partial<Record<LiveRunStatus, string>>
  earlierLabel?: (count: number) => string
  stepCountLabel?: (current: number, total: number | null) => string
  failedStepLabel?: string
  onWatch?: () => void
  watchLabel?: string
  onStop?: () => void
  stopLabel?: string
  stopping?: boolean
}

function LiveRunCard({
  skill,
  agent,
  device,
  app,
  appPrefix = "in",
  steps,
  totalSteps,
  status = "live",
  maxSteps = 4,
  statusLabels,
  earlierLabel = defaultEarlier,
  stepCountLabel = defaultStepCount,
  failedStepLabel = "Failed",
  onWatch,
  watchLabel = "Watch",
  onStop,
  stopLabel = "Stop",
  stopping = false,
  className,
  ...props
}: LiveRunCardProps) {
  const titleId = useId()
  const timeline = useRef<HTMLOListElement>(null)
  const { shown, hidden } = capItems(steps, maxSteps, 4)
  const position = stepPosition(steps.length, totalSteps)
  const label = { ...defaultStatusLabels, ...statusLabels }[status]
  const tone = statusTone[status]
  const lastId = shown.at(-1)?.id

  useEffect(() => {
    const element = timeline.current
    if (element && lastId !== undefined) element.scrollTop = element.scrollHeight
  }, [lastId])

  return (
    <article
      data-slot="live-run-card"
      data-status={status}
      aria-labelledby={titleId}
      className={cn(
        "grid min-w-0 gap-2 rounded-xl bg-glass p-2.5 text-foreground shadow-card inset-ring inset-ring-border/70 backdrop-blur-glass",
        className,
      )}
      {...props}
    >
      <div data-slot="live-run-card-header" className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-lg bg-agent text-agent-foreground [&_svg]:size-4"
        >
          <Bot />
        </span>
        <span className="grid min-w-0 flex-1">
          <span id={titleId} className="truncate text-sm font-semibold" dir="auto" title={skill}>
            {skill}
          </span>
          <span className="flex min-w-0 gap-1 text-2xs text-muted-foreground">
            <span className="min-w-0 truncate" dir="auto" title={agent}>
              {agent}
            </span>
            <span aria-hidden>·</span>
            <span className="min-w-0 truncate" dir="auto" title={device}>
              {device}
            </span>
          </span>
        </span>
        <span
          data-slot="live-run-card-status"
          className={cn("inline-flex shrink-0 items-center gap-1.5 text-2xs font-semibold", tone.text)}
        >
          <StatusDot status={tone.dot} label={null} />
          {label}
        </span>
      </div>
      {app && (
        <div
          data-slot="live-run-card-app"
          className="flex min-h-5 min-w-0 items-center gap-1.5 text-2xs text-muted-foreground"
        >
          {app.icon && (
            <span
              aria-hidden
              className="grid size-4 shrink-0 place-items-center overflow-hidden rounded-xs [&_svg]:size-3.5"
            >
              {app.icon}
            </span>
          )}
          <span className="min-w-0 truncate">
            {appPrefix}{" "}
            <bdi className="font-medium text-foreground" title={app.name}>
              {app.name}
            </bdi>
          </span>
        </div>
      )}
      {hidden > 0 && (
        <p
          data-slot="live-run-card-earlier"
          className="min-w-0 truncate ps-5 text-2xs text-muted-foreground tabular-nums"
        >
          {earlierLabel(hidden)}
        </p>
      )}
      {shown.length > 0 && (
        <ol
          ref={timeline}
          data-slot="live-run-card-steps"
          className="grid max-h-24 min-w-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,var(--color-foreground)_1rem)] motion-safe:scroll-smooth"
        >
          <AnimatePresence initial={false}>
            {shown.map((step, index) => {
              const state = stepStateFor(index, shown.length - 1, status)
              return (
                <motion.li
                  key={step.id}
                  layout="position"
                  data-slot="live-run-step"
                  data-state={state}
                  aria-current={state === "now" ? "step" : undefined}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: duration.fast } }}
                  transition={spring.enter}
                  className={cn(
                    "grid min-w-0 grid-cols-[0.875rem_minmax(0,1fr)] items-start gap-x-2 py-0.5 text-xs",
                    state === "now" ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span aria-hidden className="grid min-h-4 place-items-center">
                    <span className={cn("rounded-full", markers[state])} />
                  </span>
                  <span className="min-w-0 truncate" dir="auto" title={step.label}>
                    {step.label}
                    {state === "failed" && <span className="sr-only">, {failedStepLabel}</span>}
                  </span>
                  {state === "now" && step.detail && (
                    <code
                      dir="auto"
                      className="col-start-2 min-w-0 truncate font-mono text-2xs text-agent"
                      title={step.detail}
                    >
                      {step.detail}
                    </code>
                  )}
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ol>
      )}
      <div data-slot="live-run-card-footer" className="flex min-w-0 items-center gap-2 text-2xs text-muted-foreground">
        <span role="status" className="shrink-0 tabular-nums">
          {stepCountLabel(position.current, position.total)}
        </span>
        {position.total === null ? (
          <span className="min-w-0 flex-1" />
        ) : (
          <Progress
            className="flex-1"
            tone={status === "failed" ? "danger" : status === "done" ? "ok" : "agent"}
            value={position.current}
            max={position.total}
            label={stepCountLabel(position.current, position.total)}
          />
        )}
        {onWatch && (
          <Button variant="ghost" size="sm" onClick={onWatch}>
            {watchLabel}
          </Button>
        )}
        {onStop && status === "live" && (
          <IconButton label={stopLabel} size="sm" variant="danger-ghost" loading={stopping} onClick={onStop}>
            {stopping ? null : <Square />}
          </IconButton>
        )}
      </div>
    </article>
  )
}

export { LiveRunCard }
