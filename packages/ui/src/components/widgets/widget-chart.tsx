import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { areaPath, barRects, linePath, linePoints } from "./chart-path"

export type WidgetChartKind = "line" | "spark" | "bar"

export interface WidgetChartProps extends Omit<ComponentProps<"div">, "children"> {
  kind?: WidgetChartKind
  values: readonly number[]
  labels?: readonly string[]
  label: string
  bleed?: boolean
  empty?: string
}

const width = 240
const height = 56
const maxLabels = 24

function WidgetChart({
  kind = "line",
  values,
  labels,
  label,
  bleed = false,
  empty = "No data",
  className,
  ...props
}: WidgetChartProps) {
  if (kind === "bar") {
    const rects = barRects(values, { width, height, gap: 8, minHeight: 3 })
    const shownLabels =
      labels && labels.length === rects.length && rects.length <= maxLabels
        ? labels.map((text, index) => ({ text, id: rects[index]?.x ?? index }))
        : undefined
    return (
      <div
        data-slot="widget-chart"
        data-kind={kind}
        className={cn("mt-2 grid min-h-0 min-w-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-1.5", className)}
        {...props}
      >
        {rects.length === 0 ? (
          <p className="self-center text-xs text-(--wa-muted)">{empty}</p>
        ) : (
          <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="block size-full min-h-8 overflow-visible"
          >
            {rects.map((rect, index) => (
              <rect
                key={rect.x}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                className={index === rects.length - 1 ? "fill-(--wa-ink)" : "fill-(--wa-track)"}
              />
            ))}
          </svg>
        )}
        {shownLabels && (
          <div
            aria-hidden
            className="grid min-w-0 gap-2"
            style={{ gridTemplateColumns: `repeat(${shownLabels.length}, minmax(0, 1fr))` }}
          >
            {shownLabels.map((item) => (
              <span key={item.id} className="min-w-0 truncate text-center text-2xs text-(--wa-muted)" dir="auto">
                {item.text}
              </span>
            ))}
          </div>
        )}
      </div>
    )
  }

  const points = linePoints(values, { width, height, inset: 4 })
  const last = points.at(-1)
  return (
    <div
      data-slot="widget-chart"
      data-kind={kind}
      className={cn(
        "relative min-w-0",
        kind === "spark" ? "h-7" : "min-h-12 flex-1",
        bleed && "-mx-3.5 -mb-3.5 mt-auto h-14 flex-none",
        className,
      )}
      {...props}
    >
      {points.length === 0 ? (
        <p className="text-xs text-(--wa-muted)">{empty}</p>
      ) : (
        <>
          <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="block size-full overflow-visible"
          >
            {kind === "line" && <path d={areaPath(points, height)} className="fill-(--wa-ink)/15" />}
            <path
              d={linePath(points)}
              vectorEffect="non-scaling-stroke"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="fill-none stroke-(--wa-ink)"
            />
          </svg>
          {kind === "line" && last && (
            <span
              aria-hidden
              className="absolute size-2 -translate-1/2 rounded-full bg-(--wa-ink) ring-2 ring-(--wa-bg)"
              style={{ left: `${(last.x / width) * 100}%`, top: `${(last.y / height) * 100}%` }}
            />
          )}
        </>
      )}
    </div>
  )
}

export { WidgetChart }
