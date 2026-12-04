import { AlertDialog as AlertDialogPrimitive } from "radix-ui"
import type { ComponentProps, MouseEvent, ReactNode } from "react"
import { dialogBox, dialogSizes, scrim } from "../lib/overlay"
import { cn } from "../lib/utils"
import { Button } from "./button"

const AlertDialog = AlertDialogPrimitive.Root
const AlertDialogTrigger = AlertDialogPrimitive.Trigger

export interface AlertDialogContentProps extends Omit<ComponentProps<typeof AlertDialogPrimitive.Content>, "title"> {
  title: ReactNode
  description: ReactNode
  confirmLabel: string
  cancelLabel?: string
  onConfirm: (event: MouseEvent<HTMLButtonElement>) => void
  tone?: "danger" | "primary"
  confirming?: boolean
}

function AlertDialogContent({
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  tone = "danger",
  confirming = false,
  className,
  children,
  ...props
}: AlertDialogContentProps) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay data-slot="alert-dialog-overlay" className={scrim} />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog"
        className={cn(dialogBox, dialogSizes.sm, "gap-2 px-5 pt-5 pb-4", className)}
        {...props}
      >
        <AlertDialogPrimitive.Title className="text-base font-semibold [overflow-wrap:anywhere]">
          {title}
        </AlertDialogPrimitive.Title>
        <AlertDialogPrimitive.Description className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          {description}
        </AlertDialogPrimitive.Description>
        {children}
        <div data-slot="alert-dialog-footer" className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <AlertDialogPrimitive.Cancel asChild>
            <Button disabled={confirming}>{cancelLabel}</Button>
          </AlertDialogPrimitive.Cancel>
          <AlertDialogPrimitive.Action asChild>
            <Button variant={tone} loading={confirming} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </AlertDialogPrimitive.Action>
        </div>
      </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
  )
}

export { AlertDialog, AlertDialogContent, AlertDialogTrigger }
