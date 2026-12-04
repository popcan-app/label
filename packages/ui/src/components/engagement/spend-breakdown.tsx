import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { breakdownSlices, type BreakdownItem } from "./engagement-format"

const tones = {
  primary: "bg-primary",
  agent: "bg-agent",
  ok: "bg-ok",
  warn: "bg-warn",
  brand: "bg-brand",
  danger: "bg-danger",
  muted: "bg-muted-foreground",
} as const

export type SpendTone = keyof typeof tones

const cycle: SpendTone[] = ["primary", "agent", "ok", "warn", "brand", "danger"]

export interface SpendItem extends BreakdownItem {
  tone?: SpendTone
  detail?: string
}

export const defaultSpendMaxItems = 6

export interface SpendBreakdownProps extends Omit<ComponentProps<"section">, "children"> {
  items: readonly SpendItem[]
  label: string
  format: (value: number) => string
  maxItems?: number
  otherLabel?: string
  emptyText?: string
  totalLabel?: string
}

function formatShare(share: number): string {
  return `${Number.isInteger(share) ? share.toFixed(0) : share.toFixed(1)}%`
}

function SpendBreakdown({
  items,
  label,
  format,
  maxItems = defaultSpendMaxItems,
  otherLabel = "Other",
  emptyText = "Nothing spent",
  totalLabel,
  className,
  ...props
}: SpendBreakdownProps) {
  const slices = breakdownSlices(items, maxItems, otherLabel)
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const empty = total <= 0
  const shown = slices.map((slice, index) => {
    const item = slice.other ? undefined : items[index]
    const tone = slice.other ? "muted" : (item?.tone ?? cycle[index % cycle.length] ?? "primary")
    return { slice, index, tone: tones[tone], detail: item?.detail }
  })
  const summary = slices.map((slice) => `${slice.label} ${formatShare(slice.share)}`).join(", ")
  return (
    <section data-slot="spend-breakdown" aria-label={label} className={cn("grid min-w-0 gap-3", className)} {...props}>
      {totalLabel && (
        <p data-slot="spend-breakdown-total" className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-sm">
          <span dir="auto" className="min-w-0 text-muted-foreground">
            {totalLabel}
          </span>
          <span className="font-semibold tabular-nums">{format(total)}</span>
        </p>
      )}
      <div
        data-slot="spend-breakdown-bar"
        role="img"
        aria-label={empty ? `${label}: ${emptyText}` : `${label}: ${summary}`}
        className="flex h-2 w-full min-w-0 gap-px overflow-hidden rounded-full bg-muted"
      >
        {!empty &&
          shown
            .filter(({ slice }) => slice.share > 0)
            .map(({ slice, index, tone }) => (
              <span
                key={index}
                data-slot="spend-breakdown-segment"
                className={cn("h-full", tone)}
                style={{ width: `${slice.share}%` }}
              />
            ))}
      </div>
      {empty ? (
        <p data-slot="spend-breakdown-empty" className="text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <ul data-slot="spend-breakdown-legend" className="grid min-w-0 gap-1.5">
          {shown.map(({ slice, index, tone, detail }) => {
            return (
              <li
                key={index}
                data-slot="spend-breakdown-item"
                className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2 text-sm"
              >
                <span aria-hidden className={cn("size-2.5 rounded-xs", tone)} />
                <span className="grid min-w-0">
                  <span dir="auto" title={slice.label} className="truncate">
                    {slice.label}
                  </span>
                  {detail && (
                    <span dir="auto" title={detail} className="truncate text-xs text-muted-foreground">
                      {detail}
                    </span>
                  )}
                </span>
                <span className="text-muted-foreground tabular-nums">{formatShare(slice.share)}</span>
                <span className="text-end font-semibold tabular-nums">{format(slice.value)}</span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export { SpendBreakdown }
