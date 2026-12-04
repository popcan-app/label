import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { maskNumber } from "./format"

const tones = {
  brand: "bg-brand text-brand-foreground",
  primary: "bg-primary text-primary-foreground",
  agent: "bg-agent text-agent-foreground",
  danger: "bg-danger text-danger-foreground",
  stage: "bg-stage text-stage-foreground",
  paper: "bg-paper text-paper-foreground",
} as const

export type WalletTone = keyof typeof tones

export interface WalletFaceProps extends Omit<ComponentProps<"div">, "children"> {
  name: string
  subtitle?: string
  tone?: WalletTone
  logo?: ReactNode
  number?: string
  revealNumber?: boolean
  numberLabel?: (last: string) => string
  balance?: string
  unit?: string
  compact?: boolean
  code?: ReactNode
  children?: ReactNode
}

const defaultNumberLabel = (last: string) => (last ? `Number ending in ${last}` : "Number hidden")

function firstLetter(name: string): string {
  for (const char of name) {
    if (char.trim() && (char.codePointAt(0) ?? 0) >= 0x30) return char.toUpperCase()
  }
  return ""
}

function WalletFace({
  name,
  subtitle,
  tone = "brand",
  logo,
  number,
  revealNumber = false,
  numberLabel = defaultNumberLabel,
  balance,
  unit,
  compact = false,
  code,
  className,
  children,
  ...props
}: WalletFaceProps) {
  const masked = number && !revealNumber ? maskNumber(number) : null
  return (
    <div
      data-slot="wallet-face"
      data-tone={tone}
      data-compact={compact || undefined}
      className={cn(
        "squircle relative isolate flex w-full max-w-100 min-w-0 flex-col gap-3 overflow-hidden shadow-card",
        "after:pointer-events-none after:absolute after:-end-1/4 after:-top-1/2 after:-z-10 after:aspect-square after:w-3/4 after:rounded-full after:bg-current/8",
        compact ? "min-h-24 rounded-2xl p-3.5" : "aspect-[1.586] rounded-3xl p-4",
        tones[tone],
        className,
      )}
      {...props}
    >
      <div data-slot="wallet-face-top" className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-current/15 font-semibold [&_svg]:size-4"
        >
          <span className="text-current">{logo ?? firstLetter(name)}</span>
        </span>
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-base font-semibold" title={name} dir="auto">
            {name}
          </span>
          {subtitle && (
            <span className="truncate text-2xs opacity-80" title={subtitle} dir="auto">
              {subtitle}
            </span>
          )}
        </span>
        {balance && (
          <span className="grid max-w-1/2 min-w-0 shrink-0 justify-items-end leading-tight">
            <span className="max-w-full truncate text-lg font-semibold tracking-tight tabular-nums" title={balance}>
              {balance}
            </span>
            {unit && (
              <span className="max-w-full truncate text-2xs opacity-80" title={unit} dir="auto">
                {unit}
              </span>
            )}
          </span>
        )}
      </div>
      {!compact && children && (
        <div data-slot="wallet-face-body" className="min-w-0 text-xs opacity-90 [overflow-wrap:anywhere]">
          {children}
        </div>
      )}
      {!compact && (number || code) && (
        <div data-slot="wallet-face-bottom" className="mt-auto grid min-w-0 gap-2">
          {number &&
            (masked ? (
              <p data-slot="wallet-face-number" className="min-w-0 font-mono text-sm tracking-wider tabular-nums">
                <span aria-hidden dir="ltr">
                  {masked.text}
                </span>
                <span className="sr-only">{numberLabel(masked.last)}</span>
              </p>
            ) : (
              <p
                data-slot="wallet-face-number"
                dir="ltr"
                className="min-w-0 font-mono text-sm tracking-wider tabular-nums [overflow-wrap:anywhere]"
              >
                {number}
              </p>
            ))}
          {code}
        </div>
      )}
    </div>
  )
}

export { WalletFace }
