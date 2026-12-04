import { useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { appInitial, appTone, type AppTone } from "./tint"

const toneClasses: Record<AppTone, string> = {
  primary: "bg-primary-soft text-primary",
  agent: "bg-agent-soft text-agent",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  brand: "bg-brand text-brand-foreground",
  "primary-solid": "bg-primary text-primary-foreground",
  "agent-solid": "bg-agent text-agent-foreground",
  "danger-solid": "bg-danger text-danger-foreground",
  neutral: "bg-muted text-muted-foreground",
}

const sizes = {
  sm: "size-5 text-2xs",
  md: "size-8 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-[length:calc(var(--text-base)*1.6)]",
} as const

const radii = { sm: "rounded-xs", md: "rounded-md", lg: "rounded-xl", xl: "rounded-2xl" } as const

export type AppIconSize = keyof typeof sizes

export interface AppIconProps extends Omit<ComponentProps<"span">, "children"> {
  name: string
  src?: string
  size?: AppIconSize
  tone?: AppTone
  label?: string
  badge?: ReactNode
}

function AppIcon({ name, src, size = "md", tone, label, badge, className, ...props }: AppIconProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined)
  const showImage = src !== undefined && src !== "" && src !== failedSrc
  const shownTone = tone ?? appTone(name)
  return (
    <span
      data-slot="app-icon"
      data-tone={showImage ? undefined : shownTone}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("relative inline-grid shrink-0 place-items-center", sizes[size], className)}
      {...props}
    >
      <span
        className={cn(
          "squircle grid size-full place-items-center overflow-hidden leading-none font-semibold select-none",
          radii[size],
          showImage ? "bg-surface-2" : toneClasses[shownTone],
        )}
      >
        {showImage ? (
          <img
            src={src}
            alt=""
            draggable={false}
            className="size-full object-cover"
            onError={() => setFailedSrc(src)}
          />
        ) : (
          appInitial(name)
        )}
      </span>
      {badge !== undefined && badge !== null && badge !== false && (
        <span data-slot="app-icon-badge" className="absolute -end-1 -top-1 flex min-w-0 items-center">
          {badge}
        </span>
      )}
    </span>
  )
}

export { AppIcon }
