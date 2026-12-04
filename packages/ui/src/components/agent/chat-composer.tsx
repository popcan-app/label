import { ArrowUp, Paperclip, Square } from "lucide-react"
import { useId, type ComponentProps, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { useControllable } from "../../lib/use-controllable"
import { cn } from "../../lib/utils"
import { Button, IconButton } from "../button"
import { Textarea } from "../textarea"

export interface ChatComposerProps extends Omit<ComponentProps<"form">, "onSubmit" | "children"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSend: (text: string) => void
  onStop?: () => void
  onAttach?: () => void
  running?: boolean
  stopping?: boolean
  busyReason?: ReactNode
  disabled?: boolean
  label?: string
  placeholder?: string
  sendLabel?: string
  stopLabel?: string
  attachLabel?: string
  context?: ReactNode
  meta?: ReactNode
  maxLength?: number
  clearOnSend?: boolean
}

export function canSend(text: string, options: { running?: boolean; busy?: boolean; disabled?: boolean }): boolean {
  return text.trim().length > 0 && !options.running && !options.busy && !options.disabled
}

function ChatComposer({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSend,
  onStop,
  onAttach,
  running = false,
  stopping = false,
  busyReason,
  disabled = false,
  label = "Message",
  placeholder,
  sendLabel = "Send",
  stopLabel = "Stop",
  attachLabel = "Attach a file",
  context,
  meta,
  maxLength = 20_000,
  clearOnSend = true,
  className,
  ...props
}: ChatComposerProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const reasonId = useId()
  const busy = busyReason !== undefined && busyReason !== null && busyReason !== false && busyReason !== ""
  const ready = canSend(value, { running, busy, disabled })

  const send = () => {
    if (!ready) return
    onSend(value.trim())
    if (clearOnSend) setValue("")
  }
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    send()
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    send()
  }

  return (
    <form
      data-slot="chat-composer"
      data-state={running ? "running" : busy ? "busy" : "idle"}
      onSubmit={handleSubmit}
      className={cn(
        "grid min-w-0 gap-1 rounded-xl bg-surface p-1.5 shadow-card inset-ring inset-ring-border",
        "focus-within:inset-ring-ring focus-within:ring-3 focus-within:ring-ring/25",
        disabled && "opacity-45",
        className,
      )}
      {...props}
    >
      <Textarea
        data-slot="chat-composer-input"
        aria-label={label}
        aria-describedby={busy ? reasonId : undefined}
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        rows={2}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        className="max-h-48 min-h-10 resize-none bg-transparent inset-ring-0 focus-visible:inset-ring-0 focus-visible:ring-0 disabled:opacity-100"
      />
      {busy && (
        <p
          id={reasonId}
          data-slot="chat-composer-reason"
          role="status"
          dir="auto"
          className="min-w-0 px-2 text-xs text-warn [overflow-wrap:anywhere]"
        >
          {busyReason}
        </p>
      )}
      <div data-slot="chat-composer-actions" className="flex min-w-0 flex-wrap items-center gap-1">
        {context && <div className="flex max-w-full min-w-0 flex-wrap items-center gap-1">{context}</div>}
        {onAttach && (
          <IconButton label={attachLabel} size="sm" disabled={disabled} onClick={onAttach}>
            <Paperclip aria-hidden />
          </IconButton>
        )}
        <span className="min-w-0 flex-1" />
        {meta && (
          <span data-slot="chat-composer-meta" className="min-w-0 truncate text-xs text-muted-foreground tabular-nums">
            {meta}
          </span>
        )}
        {running && onStop ? (
          <Button data-slot="chat-composer-stop" size="sm" variant="danger-ghost" loading={stopping} onClick={onStop}>
            {!stopping && <Square aria-hidden className="fill-current" />}
            <span className="truncate">{stopLabel}</span>
          </Button>
        ) : (
          <Button
            data-slot="chat-composer-send"
            type="submit"
            size="sm"
            variant="agent"
            disabled={!ready}
            aria-describedby={busy ? reasonId : undefined}
          >
            <ArrowUp aria-hidden />
            <span className="truncate">{sendLabel}</span>
          </Button>
        )}
      </div>
    </form>
  )
}

export { ChatComposer }
