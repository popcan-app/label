import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { visibleFiles } from "./cells"

export interface DatabaseFile {
  name: string
  size?: string
}

export interface DatabaseStackProps extends Omit<ComponentProps<"button">, "children"> {
  name: string
  description?: ReactNode
  icon?: ReactNode
  files: readonly DatabaseFile[]
  selected?: boolean
  moreText?: (hidden: number) => string
  countLabel?: (count: number) => string
}

const layerClass = [
  "-translate-y-1 scale-x-95 opacity-80",
  "-translate-y-2 scale-x-90 opacity-60",
  "-translate-y-3 scale-x-85 opacity-40",
] as const

const offsetClass = ["", "mt-1", "mt-2", "mt-3"] as const

function defaultMore(hidden: number) {
  return `+${hidden} more`
}

function defaultCount(count: number) {
  return `${count} ${count === 1 ? "database" : "databases"}`
}

function DatabaseStack({
  name,
  description,
  icon,
  files,
  selected = false,
  moreText = defaultMore,
  countLabel = defaultCount,
  className,
  type = "button",
  ...props
}: DatabaseStackProps) {
  const { shown, hidden } = visibleFiles(files)
  const layers = Math.max(0, Math.min(files.length, 4) - 1)
  return (
    <button
      data-slot="database-stack"
      type={type}
      aria-pressed={selected}
      aria-label={`${name}, ${countLabel(files.length)}`}
      className={cn(
        "group relative block w-full min-w-0 rounded-xl text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45",
        offsetClass[layers],
        className,
      )}
      {...props}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0">
        {layerClass.slice(0, layers).map((layer) => (
          <span key={layer} className={cn("absolute inset-0 rounded-xl bg-surface shadow-raise", layer)} />
        ))}
      </span>
      <span
        className={cn(
          "relative grid min-w-0 gap-1.5 rounded-xl bg-surface p-2.5 shadow-raise",
          selected && "inset-ring-2 inset-ring-ring",
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon && (
            <span aria-hidden className="grid size-6 shrink-0 place-items-center [&_svg]:size-4">
              {icon}
            </span>
          )}
          <span className="grid min-w-0 flex-1">
            <span className="truncate text-sm font-semibold" dir="auto" title={name}>
              {name}
            </span>
            {description && <span className="truncate text-2xs text-muted-foreground">{description}</span>}
          </span>
          <span className="shrink-0 rounded-xs bg-muted px-1.5 text-2xs font-medium text-muted-foreground tabular-nums">
            {files.length}
          </span>
        </span>
        {files.length > 0 && (
          <span className="grid min-w-0 gap-0.5">
            {shown.map((file) => (
              <span
                key={file.name}
                data-slot="database-stack-file"
                className="flex min-h-5 min-w-0 items-center gap-2 rounded-sm bg-muted px-1.5"
              >
                <span className="min-w-0 flex-1 truncate font-mono text-xs" title={file.name}>
                  {file.name}
                </span>
                {file.size && <span className="shrink-0 text-2xs text-muted-foreground tabular-nums">{file.size}</span>}
              </span>
            ))}
            {hidden > 0 && (
              <span data-slot="database-stack-more" className="px-1.5 text-xs text-muted-foreground tabular-nums">
                {moreText(hidden)}
              </span>
            )}
          </span>
        )}
      </span>
    </button>
  )
}

export type DatabaseStackGridProps = ComponentProps<"div">

function DatabaseStackGrid({ className, ...props }: DatabaseStackGridProps) {
  return (
    <div
      data-slot="database-stack-grid"
      className={cn("grid min-w-0 grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-x-2.5 gap-y-3.5", className)}
      {...props}
    />
  )
}

export { DatabaseStack, DatabaseStackGrid }
