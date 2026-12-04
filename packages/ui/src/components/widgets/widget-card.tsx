import { CircleAlert } from "lucide-react"
import { motion } from "motion/react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { spring } from "../../motion/tokens"
import { Button, type ButtonProps } from "../button"
import { ratioOf } from "../meter"
import { Skeleton } from "../skeleton"
import { StatusDot, type Status } from "../status-dot"
import { accentVars, shownTone, toneClasses, type WidgetAccent, type WidgetTone } from "./accent"
import { ringDash } from "./chart-path"
import { updatedText } from "./format"

const sizes = {
  s: "",
  m: "col-span-2",
  l: "col-span-2 row-span-2",
  w: "col-span-full",
} as const

export type WidgetSize = keyof typeof sizes

export interface WidgetCardProps extends Omit<ComponentProps<"article">, "title"> {
  title: string
  icon?: ReactNode
  tone?: WidgetTone
  accent?: WidgetAccent
  size?: WidgetSize
  hideHeader?: boolean
  menu?: ReactNode
  badge?: ReactNode
  loading?: boolean
  error?: ReactNode
}

function WidgetCard({
  title,
  icon,
  tone = "plain",
  accent = "primary",
  size = "s",
  hideHeader = false,
  menu,
  badge,
  loading = false,
  error,
  className,
  children,
  ...props
}: WidgetCardProps) {
  const toneShown = shownTone(tone, accent)
  const hasError = error !== undefined && error !== null && error !== false && error !== ""
  return (
    <article
      data-slot="widget-card"
      data-tone={toneShown}
      data-accent={accent}
      data-size={size}
      aria-label={title}
      aria-busy={loading || undefined}
      className={cn(
        "squircle relative isolate flex min-h-0 min-w-0 flex-col gap-0.5 overflow-hidden rounded-3xl p-3.5 shadow-card",
        accentVars[accent],
        toneClasses[toneShown],
        sizes[size],
        className,
      )}
      {...props}
    >
      {(menu || badge) && (
        <div data-slot="widget-card-menu" className="absolute end-2 top-2 z-10 flex items-center gap-0.5">
          {badge}
          {menu}
        </div>
      )}
      {!hideHeader && (
        <header
          data-slot="widget-card-header"
          className={cn("flex min-w-0 items-center gap-1.5 text-xs", (menu || badge) && "pe-8")}
        >
          {icon && (
            <span aria-hidden className="flex shrink-0 text-(--wa-ink) [&_svg]:size-3.5">
              {icon}
            </span>
          )}
          <h3 className="min-w-0 truncate font-semibold text-(--wa-muted)" title={title} dir="auto">
            {title}
          </h3>
        </header>
      )}
      <div data-slot="widget-card-body" className="flex min-h-0 min-w-0 flex-1 flex-col gap-0.5">
        {loading ? (
          <div className="mt-2 grid min-w-0 gap-2">
            <Skeleton className="h-8 w-2/3 bg-(--wa-track)" />
            <Skeleton className="w-full bg-(--wa-track)" />
            <Skeleton className="w-1/2 bg-(--wa-track)" />
          </div>
        ) : hasError ? (
          <p
            data-slot="widget-card-error"
            className="mt-2 flex min-w-0 items-start gap-1.5 text-sm text-danger [overflow-wrap:anywhere] [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <CircleAlert aria-hidden />
            <span className="min-w-0">{error}</span>
          </p>
        ) : (
          children
        )}
      </div>
    </article>
  )
}

function WidgetText({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="widget-text"
      dir="auto"
      className={cn(
        "mt-1 line-clamp-4 min-w-0 text-base font-medium tracking-tight [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    />
  )
}

export interface WidgetStatProps extends Omit<ComponentProps<"div">, "children"> {
  value: ReactNode
  unit?: ReactNode
  delta?: ReactNode
  caption?: ReactNode
}

function WidgetStat({ value, unit, delta, caption, className, ...props }: WidgetStatProps) {
  return (
    <div data-slot="widget-stat" className={cn("mt-1.5 grid min-w-0 gap-1", className)} {...props}>
      <p className="flex min-w-0 items-baseline gap-1.5">
        <span className="min-w-0 truncate text-3xl leading-none font-semibold tracking-tight tabular-nums">
          {value}
        </span>
        {unit && <span className="shrink-0 text-sm font-medium text-(--wa-muted)">{unit}</span>}
      </p>
      {(delta || caption) && (
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-xs text-(--wa-muted)">
          {delta && <span className="font-semibold text-(--wa-ink) tabular-nums">{delta}</span>}
          {caption && <span className="min-w-0 [overflow-wrap:anywhere]">{caption}</span>}
        </p>
      )}
    </div>
  )
}

export interface WidgetProgressProps extends Omit<ComponentProps<"div">, "children"> {
  value: number
  max?: number
  label: string
  valueText?: string
  caption?: ReactNode
}

const ringRadius = 42

function meterNow(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0
  return Math.min(max, Math.max(0, value))
}

function WidgetProgress({ value, max = 100, label, valueText, caption, className, ...props }: WidgetProgressProps) {
  const ratio = ratioOf(value, max)
  const { length, filled } = ringDash(ratio, ringRadius)
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0
  return (
    <div
      data-slot="widget-progress"
      className={cn("flex min-h-0 min-w-0 flex-1 flex-col items-center gap-1", className)}
      {...props}
    >
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={meterNow(value, max)}
        aria-valuetext={valueText}
        className="relative grid min-h-0 w-full flex-1 place-items-center"
      >
        <svg viewBox="0 0 100 100" aria-hidden className="absolute h-full max-h-28 -rotate-90 rtl:scale-y-[-1]">
          <circle cx="50" cy="50" r={ringRadius} strokeWidth="9" className="fill-none stroke-(--wa-track)" />
          <motion.circle
            cx="50"
            cy="50"
            r={ringRadius}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={length}
            initial={false}
            animate={{ strokeDashoffset: length - filled }}
            transition={spring.ui}
            className="fill-none stroke-(--wa-ink)"
          />
        </svg>
        {valueText && (
          <span aria-hidden className="relative text-xl font-semibold tracking-tight tabular-nums">
            {valueText}
          </span>
        )}
      </div>
      {caption && (
        <p className="max-w-full min-w-0 truncate text-xs font-semibold" dir="auto">
          {caption}
        </p>
      )}
    </div>
  )
}

export interface WidgetTierProps extends Omit<ComponentProps<"div">, "children"> {
  name: string
  value: number
  max?: number
  label: string
  next?: ReactNode
}

function WidgetTier({ name, value, max = 100, label, next, className, ...props }: WidgetTierProps) {
  const ratio = ratioOf(value, max)
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0
  return (
    <div data-slot="widget-tier" className={cn("mt-1 grid min-w-0 gap-1.5", className)} {...props}>
      <p className="min-w-0 truncate text-base font-semibold" title={name} dir="auto">
        {name}
      </p>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={meterNow(value, max)}
        className="block h-1.5 w-full min-w-0 overflow-hidden rounded-full bg-(--wa-track)"
      >
        <motion.span
          initial={false}
          animate={{ scaleX: ratio }}
          transition={spring.ui}
          className="block h-full origin-left rounded-full bg-(--wa-ink) rtl:origin-right"
        />
      </div>
      {next && <p className="min-w-0 text-2xs text-(--wa-muted) [overflow-wrap:anywhere]">{next}</p>}
    </div>
  )
}

export interface WidgetListItem {
  id: string
  title: string
  detail?: string
  value?: string
  status?: Status
  statusLabel?: string
}

export interface WidgetListProps extends Omit<ComponentProps<"div">, "children"> {
  items: readonly WidgetListItem[]
  maxItems?: number
  moreLabel?: (hidden: number) => string
  empty?: ReactNode
}

const defaultMore = (hidden: number) => `+${hidden} more`

function WidgetList({
  items,
  maxItems = 4,
  moreLabel = defaultMore,
  empty = "Nothing here",
  className,
  ...props
}: WidgetListProps) {
  const cap = Math.max(0, Math.floor(Number.isFinite(maxItems) ? maxItems : 4))
  const shown = items.slice(0, cap)
  const hidden = items.length - shown.length
  if (items.length === 0) {
    return (
      <div data-slot="widget-list" data-empty="" className={cn("mt-2 min-w-0", className)} {...props}>
        <p className="min-w-0 text-sm text-(--wa-muted) [overflow-wrap:anywhere]">{empty}</p>
      </div>
    )
  }
  return (
    <div data-slot="widget-list" className={cn("mt-2 grid min-w-0 gap-2", className)} {...props}>
      <ul className="grid min-w-0 gap-2">
        {shown.map((item) => (
          <li
            key={item.id}
            data-slot="widget-list-item"
            className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5"
          >
            <StatusDot status={item.status ?? "off"} label={item.statusLabel ?? null} />
            <span className="grid min-w-0 leading-tight">
              <span className="truncate text-xs font-medium" title={item.title} dir="auto">
                {item.title}
              </span>
              {item.detail && (
                <span className="truncate text-2xs text-(--wa-muted)" title={item.detail} dir="auto">
                  {item.detail}
                </span>
              )}
            </span>
            {item.value && (
              <span className="max-w-24 truncate text-xs text-(--wa-muted) tabular-nums" title={item.value} dir="auto">
                {item.value}
              </span>
            )}
          </li>
        ))}
      </ul>
      {hidden > 0 && <p className="text-2xs text-(--wa-muted) tabular-nums">{moreLabel(hidden)}</p>}
    </div>
  )
}

export interface WidgetImageProps extends Omit<ComponentProps<"img">, "alt"> {
  alt: string
}

function WidgetImage({ alt, className, ...props }: WidgetImageProps) {
  return (
    <img
      data-slot="widget-image"
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("mt-1 block min-h-0 w-full min-w-0 flex-1 rounded-xl bg-(--wa-track) object-cover", className)}
      {...props}
    />
  )
}

function WidgetButton({ className, size = "sm", ...props }: ButtonProps) {
  return (
    <Button
      data-slot="widget-button"
      size={size}
      className={cn("mt-auto max-w-full self-start", className)}
      {...props}
    />
  )
}

function WidgetRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="widget-row" className={cn("flex min-w-0 flex-wrap items-center gap-2", className)} {...props} />
  )
}

function WidgetDivider({ className, ...props }: Omit<ComponentProps<"hr">, "children">) {
  return <hr data-slot="widget-divider" className={cn("my-1.5 h-px border-0 bg-(--wa-track)", className)} {...props} />
}

export interface WidgetUpdatedProps extends ComponentProps<"p"> {
  at?: number
  now?: number
  by?: ReactNode
}

function WidgetUpdated({ at, now, by, className, children, ...props }: WidgetUpdatedProps) {
  const text = children ?? (at !== undefined && now !== undefined ? updatedText(at, now) : null)
  if (!text && !by) return null
  return (
    <p
      data-slot="widget-updated"
      className={cn(
        "mt-auto flex min-w-0 flex-wrap items-center gap-x-1.5 pt-1.5 text-2xs text-(--wa-muted) tabular-nums",
        className,
      )}
      {...props}
    >
      {by && <span className="min-w-0 truncate">{by}</span>}
      {by && text && <span aria-hidden>·</span>}
      {text && <span className="min-w-0">{text}</span>}
    </p>
  )
}

export {
  WidgetButton,
  WidgetCard,
  WidgetDivider,
  WidgetImage,
  WidgetList,
  WidgetProgress,
  WidgetRow,
  WidgetStat,
  WidgetText,
  WidgetTier,
  WidgetUpdated,
}
