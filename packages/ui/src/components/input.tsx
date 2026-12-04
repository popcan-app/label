import type { ComponentProps, ReactNode } from "react"
import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

export interface InputProps extends ComponentProps<"input"> {
  start?: ReactNode
  end?: ReactNode
}

function Input({ className, start, end, ...props }: InputProps) {
  const { labelId: _labelId, ...field } = useFieldControl(props)
  return (
    <span
      data-slot="input"
      className={cn(
        "flex min-h-7 w-full min-w-0 items-center rounded-md bg-surface text-sm inset-ring inset-ring-input",
        "focus-within:inset-ring-ring focus-within:ring-3 focus-within:ring-ring/25",
        "has-aria-invalid:inset-ring-danger has-aria-invalid:focus-within:ring-danger/25",
        "has-disabled:opacity-45",
        className,
      )}
    >
      {start && (
        <span
          data-slot="input-start"
          className="flex shrink-0 items-center ps-2.5 text-muted-foreground [&_svg]:size-4"
        >
          {start}
        </span>
      )}
      <input
        data-slot="input-control"
        dir="auto"
        {...props}
        {...field}
        className={cn(
          "min-h-7 min-w-0 flex-1 self-stretch bg-transparent px-2.5 outline-none placeholder:text-muted-foreground",
          start && "ps-1.5",
          end && "pe-1",
        )}
      />
      {end && (
        <span data-slot="input-end" className="flex shrink-0 items-center pe-1 text-muted-foreground [&_svg]:size-4">
          {end}
        </span>
      )}
    </span>
  )
}

export { Input }
