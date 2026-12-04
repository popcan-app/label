import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { CopyButton } from "../data-display/copy-button"
import { otpCountdown, ringDash, splitOtp } from "./vault"

const radius = 8
const lowSeconds = 5

function defaultSecondsLabel(seconds: number) {
  return `${seconds} seconds left`
}

export interface OtpCodeProps extends Omit<ComponentProps<"div">, "children" | "onCopy"> {
  code: string
  now: number
  issuedAt: number
  period?: number
  label?: string
  onCopy?: (code: string) => void
  copied?: boolean
  copyLabel?: string
  copiedLabel?: string
  expiredLabel?: string
  invalidLabel?: string
  secondsLabel?: (seconds: number) => string
}

function OtpCode({
  code,
  now,
  issuedAt,
  period = 30,
  label = "One-time code",
  onCopy,
  copied = false,
  copyLabel = "Copy code",
  copiedLabel = "Copied",
  expiredLabel = "Expired",
  invalidLabel = "Invalid code",
  secondsLabel = defaultSecondsLabel,
  className,
  ...props
}: OtpCodeProps) {
  const { groups, valid } = splitOtp(code)
  const countdown = otpCountdown({ period, issuedAt, now })
  const dash = ringDash(countdown.fraction, radius)
  const state = !valid ? "invalid" : countdown.expired ? "expired" : "active"
  const low = state === "active" && countdown.seconds <= lowSeconds
  const digits = groups.join("")
  return (
    <div
      data-slot="otp-code"
      data-state={state}
      role="group"
      aria-label={label}
      className={cn("flex min-h-8 w-full min-w-0 flex-wrap items-center gap-2", className)}
      {...props}
    >
      <svg
        data-slot="otp-code-ring"
        aria-hidden
        viewBox="0 0 20 20"
        strokeWidth={3}
        className="size-5 shrink-0 -rotate-90 fill-none"
      >
        <circle cx="10" cy="10" r={radius} className="stroke-muted" />
        {state === "active" && (
          <circle
            cx="10"
            cy="10"
            r={radius}
            strokeDasharray={dash.length}
            strokeDashoffset={dash.offset}
            className={low ? "stroke-warn" : "stroke-ok"}
          />
        )}
      </svg>
      <span
        data-slot="otp-code-digits"
        dir="ltr"
        className={cn(
          "flex min-w-0 gap-2 font-mono text-base font-medium tracking-wider tabular-nums",
          state !== "active" && "text-muted-foreground line-through",
        )}
      >
        {groups[0] && <span>{groups[0]}</span>}
        {groups[1] && <span>{groups[1]}</span>}
      </span>
      <span
        data-slot="otp-code-status"
        className={cn("min-w-0 text-xs text-muted-foreground tabular-nums", low && "text-warn")}
      >
        {state === "invalid" ? (
          invalidLabel
        ) : state === "expired" ? (
          expiredLabel
        ) : (
          <>
            <span aria-hidden>{countdown.seconds}s</span>
            <span className="sr-only">{secondsLabel(countdown.seconds)}</span>
          </>
        )}
      </span>
      {onCopy && valid && (
        <CopyButton
          className="ms-auto"
          copied={copied}
          copyLabel={copyLabel}
          copiedLabel={copiedLabel}
          disabled={state !== "active"}
          onClick={() => onCopy(digits)}
        />
      )}
    </div>
  )
}

export { OtpCode }
