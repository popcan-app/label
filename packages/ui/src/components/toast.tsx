import { CircleAlert, CircleCheck, Sparkles, X } from "lucide-react"
import { Toast as ToastPrimitive } from "radix-ui"
import type { ComponentProps, MouseEvent, ReactNode } from "react"
import { cn } from "../lib/utils"
import { Button, IconButton } from "./button"

export type ToastDirection = "ltr" | "rtl"

export function toastSwipeDirection(dir: ToastDirection | undefined): "left" | "right" {
  return dir === "rtl" ? "left" : "right"
}

export interface ToastProviderProps extends ComponentProps<typeof ToastPrimitive.Provider> {
  dir?: ToastDirection
}

function ToastProvider({ dir, swipeDirection, label = "Notification", duration = 5000, ...props }: ToastProviderProps) {
  return (
    <ToastPrimitive.Provider
      swipeDirection={swipeDirection ?? toastSwipeDirection(dir)}
      label={label}
      duration={duration}
      {...props}
    />
  )
}

function ToastViewport({ className, ...props }: ComponentProps<typeof ToastPrimitive.Viewport>) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed end-0 bottom-0 z-50 m-0 flex max-h-dvh w-full max-w-sm min-w-0 list-none flex-col-reverse gap-2 p-4 outline-none",
        className,
      )}
      {...props}
    />
  )
}

export const toastTones = {
  neutral: { icon: null, className: "text-muted-foreground" },
  ok: { icon: CircleCheck, className: "text-ok" },
  danger: { icon: CircleAlert, className: "text-danger" },
  agent: { icon: Sparkles, className: "text-agent" },
} as const

export type ToastTone = keyof typeof toastTones

export interface ToastAction {
  label: string
  altText: string
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
}

export interface ToastProps extends Omit<ComponentProps<typeof ToastPrimitive.Root>, "title"> {
  title: ReactNode
  description?: ReactNode
  tone?: ToastTone
  icon?: ReactNode
  action?: ToastAction
  closeLabel?: string
}

function Toast({
  title,
  description,
  tone = "neutral",
  icon,
  action,
  closeLabel = "Close",
  className,
  children,
  ...props
}: ToastProps) {
  const ToneIcon = toastTones[tone].icon
  const lead = icon ?? (ToneIcon ? <ToneIcon aria-hidden /> : null)
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-tone={tone}
      className={cn(
        "pointer-events-auto relative flex w-full min-w-0 items-start gap-2.5 rounded-xl bg-glass py-2 ps-3 pe-2 text-sm text-foreground shadow-float inset-ring inset-ring-border/70 backdrop-blur-glass",
        "animate-pop-in [--pop-y:8px] data-[state=closed]:animate-pop-out",
        "data-[swipe=cancel]:translate-x-0 data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=end]:animate-fade-out",
        className,
      )}
      {...props}
    >
      {lead && (
        <span data-slot="toast-icon" className={cn("mt-0.5 flex shrink-0 [&_svg]:size-4", toastTones[tone].className)}>
          {lead}
        </span>
      )}
      <div data-slot="toast-content" className="grid min-w-0 flex-1 gap-0.5 py-0.5 [overflow-wrap:anywhere]">
        <ToastPrimitive.Title data-slot="toast-title" dir="auto" className="font-medium">
          {title}
        </ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description data-slot="toast-description" dir="auto" className="text-muted-foreground">
            {description}
          </ToastPrimitive.Description>
        )}
        {children}
      </div>
      {action && (
        <ToastPrimitive.Action altText={action.altText} asChild>
          <Button
            data-slot="toast-action"
            size="sm"
            variant="ghost"
            className="mt-0.5 max-w-1/2"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        </ToastPrimitive.Action>
      )}
      <ToastPrimitive.Close asChild>
        <IconButton data-slot="toast-close" label={closeLabel} size="sm">
          <X aria-hidden />
        </IconButton>
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  )
}

export { Toast, ToastProvider, ToastViewport }
