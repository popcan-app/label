import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import type { ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { useControllable } from "../../lib/use-controllable"
import { Field } from "../field"
import { Input } from "../input"
import {
  amountInputMaxLength,
  defaultAmountLimits,
  formatMinor,
  parseAmount,
  type AmountError,
  type AmountLimits,
  type AmountParse,
} from "./engagement-format"

export type SupportSelection = { kind: "preset"; amount: number } | { kind: "custom"; text: string }

export const maxPresetAmounts = 8

export function selectionAmount(selection: SupportSelection, limits: AmountLimits = defaultAmountLimits): AmountParse {
  if (selection.kind === "custom") return parseAmount(selection.text, limits)
  if (!Number.isSafeInteger(selection.amount) || selection.amount <= 0) return { ok: false, error: "invalid" }
  return { ok: true, amount: selection.amount }
}

export function defaultAmountError(
  error: AmountError,
  limits: AmountLimits,
  format: (minor: number) => string,
): string {
  if (error === "too-small") return `At least ${format(limits.min)}`
  if (error === "too-large") return `At most ${format(limits.max)}`
  return error === "empty" ? "Enter an amount" : "Use digits and one decimal point"
}

function presetValue(amount: number): string {
  return String(amount)
}

export interface SupportAmountsProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange" | "dir"
> {
  amounts: readonly number[]
  value?: SupportSelection
  defaultValue?: SupportSelection
  onValueChange?: (next: SupportSelection) => void
  label: string
  customLabel: string
  customPlaceholder?: string
  periodText?: string
  currencySymbol?: string
  limits?: AmountLimits
  format?: (minor: number) => string
  errorFor?: (error: AmountError, limits: AmountLimits) => string
  disabled?: boolean
}

function SupportAmounts({
  amounts,
  value,
  defaultValue,
  onValueChange,
  label,
  customLabel,
  customPlaceholder,
  periodText,
  currencySymbol = "€",
  limits = defaultAmountLimits,
  format = formatMinor,
  errorFor,
  disabled = false,
  className,
  ...props
}: SupportAmountsProps) {
  const presets = amounts.filter((amount) => Number.isSafeInteger(amount) && amount > 0).slice(0, maxPresetAmounts)
  const first = presets[0]
  const fallback: SupportSelection =
    first === undefined ? { kind: "custom", text: "" } : { kind: "preset", amount: first }
  const [selection, setSelection] = useControllable(value, defaultValue ?? fallback, onValueChange)
  const customText = selection.kind === "custom" ? selection.text : ""
  const parsed = selection.kind === "custom" && customText.trim() !== "" ? parseAmount(customText, limits) : undefined
  const error =
    parsed && !parsed.ok
      ? errorFor
        ? errorFor(parsed.error, limits)
        : defaultAmountError(parsed.error, limits, format)
      : undefined
  const checked = selection.kind === "preset" ? presetValue(selection.amount) : ""

  return (
    <div data-slot="support-amounts" className={cn("grid min-w-0 gap-3", className)} {...props}>
      {presets.length > 0 && (
        <RadioGroupPrimitive.Root
          data-slot="support-amounts-presets"
          aria-label={label}
          value={checked}
          disabled={disabled}
          onValueChange={(next) => {
            const amount = presets.find((preset) => presetValue(preset) === next)
            if (amount !== undefined) setSelection({ kind: "preset", amount })
          }}
          className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(6rem,100%),1fr))] gap-1.5"
        >
          {presets.map((amount) => (
            <RadioGroupPrimitive.Item
              key={amount}
              value={presetValue(amount)}
              data-slot="support-amounts-option"
              className={cn(
                "grid min-h-14 min-w-0 content-center justify-items-center gap-0.5 rounded-lg bg-surface px-2 py-2.5 inset-ring inset-ring-border",
                "not-disabled:hover:bg-hover disabled:opacity-45",
                "data-[state=checked]:bg-primary-soft data-[state=checked]:inset-ring-2 data-[state=checked]:inset-ring-primary",
                "focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
              )}
            >
              <span title={format(amount)} className="max-w-full truncate text-base font-semibold tabular-nums">
                {format(amount)}
              </span>
              {periodText && (
                <span dir="auto" title={periodText} className="max-w-full truncate text-2xs text-muted-foreground">
                  {periodText}
                </span>
              )}
            </RadioGroupPrimitive.Item>
          ))}
        </RadioGroupPrimitive.Root>
      )}
      <Field label={customLabel} error={error} disabled={disabled}>
        <Input
          start={currencySymbol}
          inputMode="decimal"
          autoComplete="off"
          maxLength={amountInputMaxLength}
          placeholder={customPlaceholder}
          value={customText}
          onChange={(event) =>
            setSelection({ kind: "custom", text: event.currentTarget.value.slice(0, amountInputMaxLength) })
          }
          className={cn(selection.kind === "custom" && customText !== "" && !error && "inset-ring-primary")}
        />
      </Field>
    </div>
  )
}

export { SupportAmounts }
