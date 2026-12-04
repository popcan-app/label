import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

export type RadioGroupProps = ComponentProps<typeof RadioGroupPrimitive.Root>

function RadioGroup({ className, ...props }: RadioGroupProps) {
  const { labelId, id: _id, ...field } = useFieldControl(props)
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      {...props}
      {...field}
      className={cn("grid min-w-0 gap-2", className)}
    />
  )
}

export interface RadioGroupItemProps extends Omit<ComponentProps<typeof RadioGroupPrimitive.Item>, "children"> {
  label: ReactNode
  description?: ReactNode
}

function RadioGroupItem({ label, description, className, id, ...props }: RadioGroupItemProps) {
  const base = useId()
  const itemId = id ?? `${base}-item`
  const descriptionId = description ? `${base}-description` : undefined
  return (
    <div
      data-slot="radio-group-item"
      className={cn("flex min-w-0 items-start gap-2.5 has-disabled:opacity-45", className)}
    >
      <RadioGroupPrimitive.Item
        id={itemId}
        aria-describedby={descriptionId}
        {...props}
        className={cn(
          "relative mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-surface inset-ring inset-ring-input before:absolute before:-inset-1",
          "data-[state=checked]:bg-primary data-[state=checked]:inset-ring-primary aria-invalid:inset-ring-danger",
        )}
      >
        <RadioGroupPrimitive.Indicator className="size-1.5 rounded-full bg-primary-foreground" />
      </RadioGroupPrimitive.Item>
      <div className="grid min-w-0 gap-0.5">
        <label htmlFor={itemId} className="min-w-0 text-sm [overflow-wrap:anywhere]">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}

export { RadioGroup, RadioGroupItem }
