import { X } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"
import type { ComponentProps, ReactNode } from "react"
import { dialogBox, dialogSizes, scrim } from "../lib/overlay"
import { cn } from "../lib/utils"
import { IconButton } from "./button"

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogClose = DialogPrimitive.Close

export interface DialogContentProps extends Omit<ComponentProps<typeof DialogPrimitive.Content>, "title"> {
  title: ReactNode
  description?: ReactNode
  footer?: ReactNode
  size?: keyof typeof dialogSizes
  closeLabel?: string
  hideClose?: boolean
}

function DialogContent({
  title,
  description,
  footer,
  size = "md",
  closeLabel = "Close",
  hideClose = false,
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay data-slot="dialog-overlay" className={scrim} />
      <DialogPrimitive.Content
        data-slot="dialog"
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(dialogBox, dialogSizes[size], className)}
        {...props}
      >
        <div data-slot="dialog-header" className="flex min-w-0 items-start gap-3 px-5 pt-4 pb-2">
          <div className="grid min-w-0 flex-1 gap-1 [overflow-wrap:anywhere]">
            <DialogPrimitive.Title className="text-base font-semibold">{title}</DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="text-sm text-muted-foreground">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          {!hideClose && (
            <DialogPrimitive.Close asChild>
              <IconButton label={closeLabel} size="sm" className="-me-1.5">
                <X aria-hidden />
              </IconButton>
            </DialogPrimitive.Close>
          )}
        </div>
        {children && (
          <div data-slot="dialog-body" className="min-h-0 min-w-0 overflow-y-auto px-5 py-2 text-sm">
            {children}
          </div>
        )}
        {footer && (
          <div data-slot="dialog-footer" className="flex flex-wrap items-center justify-end gap-2 px-5 pt-3 pb-4">
            {footer}
          </div>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export { Dialog, DialogClose, DialogContent, DialogTrigger }
