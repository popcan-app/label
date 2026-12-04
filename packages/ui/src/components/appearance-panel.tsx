import { looks as allLooks, lookAttributes, type Look, type LookId, type LookScheme } from "@popcan/tokens/looks"
import { Check } from "lucide-react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../lib/utils"
import { SwitchRow } from "./inspector"

export interface AppearanceLook extends Look {
  id: LookId
}

export interface AppearancePanelProps extends Omit<ComponentProps<"div">, "children"> {
  look: LookId
  onLookChange: (look: LookId) => void
  glass: boolean
  onGlassChange: (glass: boolean) => void
  followSystem?: boolean
  onFollowSystemChange?: (followSystem: boolean) => void
  looks?: readonly AppearanceLook[]
  disabled?: boolean
  lookLabel?: ReactNode
  glassLabel?: ReactNode
  glassDescription?: ReactNode
  followSystemLabel?: ReactNode
  followSystemDescription?: ReactNode
  schemeLabels?: Record<LookScheme, string>
}

const defaultSchemeLabels = { light: "Light", dark: "Dark" } as const

function AppearancePanel({
  look,
  onLookChange,
  glass,
  onGlassChange,
  followSystem,
  onFollowSystemChange,
  looks = allLooks,
  disabled = false,
  lookLabel = "Look",
  glassLabel = "Frosted glass",
  glassDescription,
  followSystemLabel = "Match system",
  followSystemDescription,
  schemeLabels = defaultSchemeLabels,
  className,
  ...props
}: AppearancePanelProps) {
  const labelId = useId()
  const handleLook = (value: string) => {
    const next = looks.find((item) => item.id === value)
    if (next) onLookChange(next.id)
  }
  return (
    <div data-slot="appearance-panel" className={cn("grid min-w-0 gap-4", className)} {...props}>
      <div className="grid min-w-0 gap-2">
        <p id={labelId} className="min-w-0 truncate text-sm font-medium">
          {lookLabel}
        </p>
        <RadioGroupPrimitive.Root
          data-slot="appearance-looks"
          aria-labelledby={labelId}
          value={look}
          onValueChange={handleLook}
          disabled={disabled}
          className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(7rem,100%),1fr))] gap-2"
        >
          {looks.map((item) => (
            <LookSwatch key={item.id} look={item} scheme={schemeLabels[item.scheme]} />
          ))}
        </RadioGroupPrimitive.Root>
      </div>
      {onFollowSystemChange && (
        <SwitchRow
          label={followSystemLabel}
          description={followSystemDescription}
          checked={followSystem ?? false}
          onCheckedChange={onFollowSystemChange}
          disabled={disabled}
        />
      )}
      <SwitchRow
        label={glassLabel}
        description={glassDescription}
        checked={glass}
        onCheckedChange={onGlassChange}
        disabled={disabled}
      />
    </div>
  )
}

interface LookSwatchProps {
  look: AppearanceLook
  scheme: string
}

function LookSwatch({ look, scheme }: LookSwatchProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="appearance-look"
      value={look.id}
      title={look.name}
      className="group grid min-w-0 gap-1.5 rounded-lg p-1.5 text-start not-disabled:hover:bg-hover disabled:opacity-45 data-[state=checked]:bg-selected"
    >
      <span
        {...lookAttributes(look.id)}
        aria-hidden
        data-slot="appearance-look-preview"
        className="relative flex min-h-10 items-end gap-1 rounded-md bg-background p-1.5 shadow-raise group-data-[state=checked]:inset-ring-2 group-data-[state=checked]:inset-ring-primary"
      >
        <span className="size-3 rounded-full bg-primary" />
        <span className="size-3 rounded-full bg-brand" />
        <span className="size-3 rounded-full bg-agent" />
        <RadioGroupPrimitive.Indicator className="absolute end-1 top-1 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check aria-hidden className="size-3" />
        </RadioGroupPrimitive.Indicator>
      </span>
      <span className="grid min-w-0">
        <span className="truncate text-sm font-medium" dir="auto">
          {look.name}
        </span>
        <span className="truncate text-xs text-muted-foreground">{scheme}</span>
      </span>
    </RadioGroupPrimitive.Item>
  )
}

export { AppearancePanel }
