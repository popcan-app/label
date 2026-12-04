import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../lib/utils"
import { Field } from "./field"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Switch } from "./switch"

export interface InspectorGroupProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode
  action?: ReactNode
}

function InspectorGroup({ title, action, className, children, ...props }: InspectorGroupProps) {
  const titleId = useId()
  return (
    <section
      data-slot="inspector-group"
      aria-labelledby={title ? titleId : undefined}
      className={cn("grid min-w-0 gap-2 border-b border-border px-4 py-3 last:border-b-0", className)}
      {...props}
    >
      {(title || action) && (
        <div className="flex min-h-6 min-w-0 items-center gap-2">
          {title && (
            <h2 id={titleId} className="min-w-0 flex-1 truncate text-xs font-semibold text-muted-foreground">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

function KeyValueList({ className, ...props }: ComponentProps<"dl">) {
  return <dl data-slot="key-value-list" className={cn("grid min-w-0 gap-1.5", className)} {...props} />
}

export interface KeyValueRowProps extends Omit<ComponentProps<"div">, "children"> {
  label: ReactNode
  value: ReactNode
  mono?: boolean
}

function KeyValueRow({ label, value, mono = false, className, ...props }: KeyValueRowProps) {
  return (
    <div
      data-slot="key-value-row"
      className={cn("grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-baseline gap-3 text-sm", className)}
      {...props}
    >
      <dt className="min-w-0 truncate text-muted-foreground">{label}</dt>
      <dd className={cn("min-w-0 text-end [overflow-wrap:anywhere]", mono && "font-mono text-xs")} dir="auto">
        {value}
      </dd>
    </div>
  )
}

export interface SwitchRowProps extends Omit<ComponentProps<typeof Switch>, "children"> {
  label: ReactNode
  description?: ReactNode
}

function SwitchRow({ label, description, className, ...props }: SwitchRowProps) {
  return (
    <Field data-slot="switch-row" layout="row" label={label} description={description} className={className}>
      <Switch {...props} />
    </Field>
  )
}

export interface SegmentedRowProps extends Omit<ComponentProps<typeof SegmentedControl>, "children"> {
  label: ReactNode
  description?: ReactNode
  options: readonly { value: string; label: string; disabled?: boolean }[]
}

function SegmentedRow({ label, description, options, className, ...props }: SegmentedRowProps) {
  return (
    <Field data-slot="segmented-row" label={label} description={description} className={className}>
      <SegmentedControl className="w-full" {...props}>
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </Field>
  )
}

export { InspectorGroup, KeyValueList, KeyValueRow, SegmentedRow, SwitchRow }
