import type { ComponentProps } from "react"
import { cn } from "../lib/utils"
import { useFieldControl } from "./field"

export type TextareaProps = ComponentProps<"textarea">

function Textarea({ className, ...props }: TextareaProps) {
  const { labelId: _labelId, ...field } = useFieldControl(props)
  return (
    <textarea
      data-slot="textarea"
      dir="auto"
      {...props}
      {...field}
      className={cn(
        "block max-h-80 min-h-16 w-full min-w-0 resize-y rounded-md bg-surface px-2.5 py-1.5 text-sm field-sizing-content inset-ring inset-ring-input outline-none placeholder:text-muted-foreground",
        "focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/25",
        "aria-invalid:inset-ring-danger aria-invalid:focus-visible:ring-danger/25 disabled:opacity-45",
        className,
      )}
    />
  )
}

export { Textarea }
