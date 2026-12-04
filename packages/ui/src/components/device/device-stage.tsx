import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { type DeviceKind, type DeviceOrientation, fitWidth, frameRatio } from "./device-state"

export interface DeviceStageProps extends Omit<ComponentProps<"section">, "children"> {
  label: string
  kind?: DeviceKind
  orientation?: DeviceOrientation
  aspectRatio?: number
  outline?: "none" | "agent"
  badge?: ReactNode
  overlay?: ReactNode
  controls?: ReactNode
  children?: ReactNode
}

function DeviceStage({
  label,
  kind = "phone",
  orientation,
  aspectRatio,
  outline = "none",
  badge,
  overlay,
  controls,
  className,
  children,
  ...props
}: DeviceStageProps) {
  const ratio = frameRatio({ kind, orientation, aspectRatio })
  return (
    <section
      data-slot="device-stage"
      data-kind={kind}
      aria-label={label}
      className={cn(
        "relative isolate flex size-full min-h-0 min-w-0 flex-col overflow-hidden bg-stage text-stage-foreground",
        className,
      )}
      {...props}
    >
      {badge && (
        <div data-slot="device-stage-badge" className="flex min-w-0 shrink-0 justify-center px-3 pt-3">
          {badge}
        </div>
      )}
      <div data-slot="device-stage-viewport" className="min-h-0 min-w-0 flex-1 p-5 [container-type:size]">
        <div className="grid size-full place-items-center">
          <div
            data-slot="device-frame"
            data-kind={kind}
            data-outline={outline}
            className={cn(
              "relative max-h-full max-w-full bg-stage-foreground/6 p-2.5 shadow-overlay ring-1 ring-stage-foreground/10",
              kind === "phone" ? "rounded-4xl" : "rounded-3xl",
              outline === "agent" && "ring-2 ring-agent",
            )}
            style={{ aspectRatio: ratio, width: fitWidth(ratio) }}
          >
            <div
              data-slot="device-screen"
              className={cn(
                "relative size-full overflow-hidden bg-stage [&>img]:size-full [&>img]:object-contain [&>video]:size-full [&>video]:object-contain",
                kind === "phone" ? "rounded-3xl" : "rounded-2xl",
              )}
            >
              {children}
              {overlay}
            </div>
          </div>
        </div>
      </div>
      {controls && (
        <div data-slot="device-stage-controls" className="flex min-w-0 shrink-0 justify-center px-3 pb-4">
          {controls}
        </div>
      )}
    </section>
  )
}

export { DeviceStage }
