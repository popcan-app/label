import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../lib/utils"

const tagVariants = cva(
  "inline-flex max-w-full min-w-0 shrink-0 items-center gap-1 font-medium whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        primary: "bg-primary-soft text-primary",
        agent: "bg-agent-soft text-agent",
        ok: "bg-ok-soft text-ok",
        warn: "bg-warn-soft text-warn",
        danger: "bg-danger-soft text-danger",
        outline: "bg-transparent text-muted-foreground inset-ring inset-ring-border",
      },
      size: {
        sm: "min-h-4.5 px-1.5 text-2xs",
        md: "min-h-5 px-2 text-xs",
      },
      shape: {
        tag: "rounded-xs",
        pill: "rounded-full",
      },
    },
    defaultVariants: { tone: "neutral", size: "md", shape: "tag" },
  },
)

export interface TagProps extends ComponentProps<"span">, VariantProps<typeof tagVariants> {}

function Tag({ tone, size, shape, className, children, ...props }: TagProps) {
  return (
    <span
      data-slot="tag"
      data-tone={tone ?? "neutral"}
      className={cn(tagVariants({ tone, size, shape }), className)}
      {...props}
    >
      {typeof children === "string" ? (
        <span className="min-w-0 truncate" dir="auto">
          {children}
        </span>
      ) : (
        children
      )}
    </span>
  )
}

export type PillProps = Omit<TagProps, "shape">

function Pill(props: PillProps) {
  return <Tag shape="pill" {...props} />
}

export { Pill, Tag, tagVariants }
