import { CircleAlert, SendHorizontal } from "lucide-react"
import { useId, type ComponentProps, type FormEvent, type ReactNode } from "react"
import { useControllable } from "../../lib/use-controllable"
import { cn } from "../../lib/utils"
import { Button } from "../button"

export interface ReplyComposerProps extends Omit<ComponentProps<"form">, "onSubmit" | "children"> {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSend: (text: string) => void
  placeholder?: string
  sendLabel?: string
  sending?: boolean
  disabled?: boolean
  disabledReason?: ReactNode
  error?: ReactNode
  note?: ReactNode
  maxLength?: number
}

function ReplyComposer({
  label,
  value,
  defaultValue = "",
  onValueChange,
  onSend,
  placeholder,
  sendLabel = "Send",
  sending = false,
  disabled = false,
  disabledReason,
  error,
  note,
  maxLength = 2000,
  className,
  ...props
}: ReplyComposerProps) {
  const base = useId()
  const ids = { input: `${base}-input`, note: `${base}-note`, error: `${base}-error`, reason: `${base}-reason` }
  const [text, setText] = useControllable(value, defaultValue, onValueChange)
  const trimmed = text.trim()
  const hasError = error !== undefined && error !== null && error !== false && error !== ""
  const showReason = disabled && Boolean(disabledReason)
  const describedBy =
    [note ? ids.note : null, hasError ? ids.error : null, showReason ? ids.reason : null].filter(Boolean).join(" ") ||
    undefined
  const blocked = disabled || sending

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (blocked || trimmed === "") return
    onSend(trimmed)
  }

  return (
    <form
      data-slot="reply-composer"
      data-disabled={disabled || undefined}
      aria-busy={sending || undefined}
      onSubmit={submit}
      className={cn("grid min-w-0 gap-1.5", className)}
      {...props}
    >
      <div
        data-slot="reply-composer-field"
        className={cn(
          "flex min-w-0 items-end gap-1.5 rounded-xl bg-surface p-1 shadow-raise inset-ring inset-ring-input",
          "focus-within:inset-ring-ring focus-within:ring-3 focus-within:ring-ring/25",
          hasError && "inset-ring-danger focus-within:ring-danger/25",
          disabled && "bg-muted shadow-none",
        )}
      >
        <input
          id={ids.input}
          data-slot="reply-composer-input"
          aria-label={label}
          aria-describedby={describedBy}
          aria-invalid={hasError || undefined}
          dir="auto"
          value={text}
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          className="min-h-7 min-w-0 flex-1 self-stretch bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground disabled:text-muted-foreground"
        />
        <Button
          type="submit"
          data-slot="reply-composer-send"
          variant="primary"
          size="md"
          loading={sending}
          disabled={disabled || trimmed === ""}
        >
          {!sending && <SendHorizontal aria-hidden className="rtl:-scale-x-100" />}
          <span className="truncate">{sendLabel}</span>
        </Button>
      </div>
      <div aria-live="polite" className="empty:hidden">
        {hasError && (
          <p
            id={ids.error}
            data-slot="reply-composer-error"
            className="flex min-w-0 items-start gap-1 text-xs text-danger [overflow-wrap:anywhere]"
          >
            <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
            <span className="min-w-0">{error}</span>
          </p>
        )}
      </div>
      {showReason && (
        <p
          id={ids.reason}
          data-slot="reply-composer-reason"
          className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
        >
          {disabledReason}
        </p>
      )}
      {note && (
        <p
          id={ids.note}
          data-slot="reply-composer-note"
          className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
        >
          {note}
        </p>
      )}
    </form>
  )
}

export { ReplyComposer }
