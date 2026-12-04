import { Check, ChevronDown, ChevronUp } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"
import type { ComponentProps, ReactNode } from "react"
import { menuItem, menuLabel, menuSeparator, popover } from "../lib/overlay"
import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

export type SelectProps = ComponentProps<typeof SelectPrimitive.Root>

function Select({ disabled, required, ...props }: SelectProps) {
  const field = useFieldControl({ disabled, required })
  return <SelectPrimitive.Root disabled={field.disabled} required={field.required} {...props} />
}

export interface SelectTriggerProps extends Omit<ComponentProps<typeof SelectPrimitive.Trigger>, "children"> {
  placeholder?: ReactNode
  start?: ReactNode
}

function SelectTrigger({ className, placeholder, start, ...props }: SelectTriggerProps) {
  const { labelId: _labelId, required: _required, ...field } = useFieldControl(props)
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      {...props}
      {...field}
      className={cn(
        "flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-md bg-surface ps-2.5 pe-1.5 text-start text-sm inset-ring inset-ring-input outline-none",
        "focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/25 data-[state=open]:inset-ring-ring data-placeholder:text-muted-foreground",
        "aria-invalid:inset-ring-danger aria-invalid:focus-visible:ring-danger/25 disabled:opacity-45",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
    >
      {start && (
        <span data-slot="select-start" className="flex shrink-0 items-center text-muted-foreground">
          {start}
        </span>
      )}
      <span
        data-slot="select-value"
        className="flex min-w-0 flex-1 items-center *:min-w-0 *:flex-1 *:truncate [&_svg]:text-muted-foreground"
      >
        <SelectPrimitive.Value dir="auto" placeholder={placeholder} />
      </span>
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden data-slot="select-icon" className="text-muted-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

const scrollButton = "flex min-h-6 items-center justify-center text-muted-foreground [&_svg]:size-4"

export type SelectContentProps = ComponentProps<typeof SelectPrimitive.Content>

function SelectContent({ className, children, position = "popper", sideOffset = 4, ...props }: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={position === "popper" ? sideOffset : undefined}
        collisionPadding={8}
        className={cn(
          popover,
          "relative max-h-[min(20rem,var(--radix-select-content-available-height))] max-w-80 min-w-44 overflow-hidden origin-(--radix-select-content-transform-origin)",
          position === "popper" && "w-full min-w-(--radix-select-trigger-width)",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton data-slot="select-scroll-up" className={scrollButton}>
          <ChevronUp aria-hidden />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport data-slot="select-viewport" className="p-1">
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton data-slot="select-scroll-down" className={scrollButton}>
          <ChevronDown aria-hidden />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export interface SelectItemProps extends Omit<ComponentProps<typeof SelectPrimitive.Item>, "children"> {
  children: ReactNode
  description?: ReactNode
  icon?: ReactNode
}

function SelectItem({ className, children, description, icon, textValue, ...props }: SelectItemProps) {
  const label = typeof children === "string" ? children : undefined
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      textValue={textValue ?? label}
      className={cn(menuItem, "items-start py-1 pe-7", className)}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <SelectPrimitive.ItemText asChild>
          <span data-slot="select-item-text" className="flex min-w-0 items-center gap-2">
            {icon}
            <span data-slot="select-item-label" dir="auto" title={label} className="min-w-0 truncate">
              {children}
            </span>
          </span>
        </SelectPrimitive.ItemText>
        {description && (
          <span
            data-slot="select-item-description"
            dir="auto"
            className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
          >
            {description}
          </span>
        )}
      </span>
      <SelectPrimitive.ItemIndicator className="absolute end-2 top-1.5 grid size-4 place-items-center">
        <Check aria-hidden className="text-foreground!" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export type SelectGroupProps = ComponentProps<typeof SelectPrimitive.Group>

function SelectGroup(props: SelectGroupProps) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

export type SelectLabelProps = ComponentProps<typeof SelectPrimitive.Label>

function SelectLabel({ className, ...props }: SelectLabelProps) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn(menuLabel, className)} {...props} />
}

export type SelectSeparatorProps = ComponentProps<typeof SelectPrimitive.Separator>

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn(menuSeparator, className)} {...props} />
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger }
