import { TriangleAlert } from "lucide-react"
import { useMemo, type ComponentProps } from "react"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { InspectorGroup, SegmentedRow, SwitchRow } from "../inspector"
import { idleLabel, idleOptions, retryNote, type DeviceControl, type DeviceMode, type DeviceRetry } from "./device-text"

export interface DeviceInspectorText {
  deviceGroup: string
  mode: string
  alwaysOn: string
  onDemand: string
  idle: string
  idleAlwaysOn: string
  screenOff: string
  screenOffDescription: string
  economy: string
  economyDescription: string
  controlGroup: string
  control: string
  you: string
  agent: string
  retryGroup: string
  retryNow: string
}

export const defaultDeviceInspectorText: DeviceInspectorText = {
  deviceGroup: "Device",
  mode: "Mode",
  alwaysOn: "Always on",
  onDemand: "On demand",
  idle: "Sleep when idle",
  idleAlwaysOn: "Only on-demand devices go to sleep.",
  screenOff: "Screen off",
  screenOffDescription: "Keeps running with the screen dark.",
  economy: "Economy",
  economyDescription: "Lower frame rate and resolution.",
  controlGroup: "Control",
  control: "Who drives",
  you: "You",
  agent: "Agent",
  retryGroup: "Waking up",
  retryNow: "Try now",
}

const modes: readonly DeviceMode[] = ["always-on", "on-demand"]
const controls: readonly DeviceControl[] = ["you", "agent"]

function pick<T extends string>(options: readonly T[], value: string): T | undefined {
  return options.find((option) => option === value)
}

export interface DeviceInspectorProps extends Omit<ComponentProps<"div">, "children"> {
  mode: DeviceMode
  onModeChange: (mode: DeviceMode) => void
  idleTimeout: number
  onIdleTimeoutChange: (seconds: number) => void
  idleChoices?: readonly number[]
  formatIdle?: (seconds: number) => string
  screenOff: boolean
  onScreenOffChange: (screenOff: boolean) => void
  economy: boolean
  onEconomyChange: (economy: boolean) => void
  control: DeviceControl
  onControlChange: (control: DeviceControl) => void
  controlDisabledReason?: string
  retry?: DeviceRetry
  formatRetry?: (retry: DeviceRetry) => string
  onRetryNow?: () => void
  retryPending?: boolean
  disabled?: boolean
  text?: Partial<DeviceInspectorText>
}

function DeviceInspector({
  mode,
  onModeChange,
  idleTimeout,
  onIdleTimeoutChange,
  idleChoices,
  formatIdle = idleLabel,
  screenOff,
  onScreenOffChange,
  economy,
  onEconomyChange,
  control,
  onControlChange,
  controlDisabledReason,
  retry,
  formatRetry = retryNote,
  onRetryNow,
  retryPending = false,
  disabled = false,
  text: textOverrides,
  className,
  ...props
}: DeviceInspectorProps) {
  const text = useMemo(() => ({ ...defaultDeviceInspectorText, ...textOverrides }), [textOverrides])
  const onDemand = mode === "on-demand"
  const modeOptions = [
    { value: "always-on", label: text.alwaysOn },
    { value: "on-demand", label: text.onDemand },
  ]
  const idle = idleOptions(idleTimeout, idleChoices).map((seconds) => ({
    value: String(seconds),
    label: formatIdle(seconds),
  }))
  const controlOptions = [
    { value: "you", label: text.you },
    { value: "agent", label: text.agent },
  ]

  return (
    <div data-slot="device-inspector" className={cn("grid min-w-0", className)} {...props}>
      {retry && (
        <InspectorGroup data-slot="device-inspector-retry" title={text.retryGroup}>
          <div role="status" className="flex min-w-0 items-start gap-2 rounded-lg bg-warn-soft p-2.5 text-sm">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warn" />
            <p className="min-w-0 flex-1 [overflow-wrap:anywhere]" dir="auto">
              {formatRetry(retry)}
            </p>
          </div>
          {onRetryNow && (
            <div className="flex min-w-0 flex-wrap gap-2">
              <Button size="sm" loading={retryPending} disabled={disabled} onClick={onRetryNow}>
                {text.retryNow}
              </Button>
            </div>
          )}
        </InspectorGroup>
      )}
      <InspectorGroup title={text.deviceGroup}>
        <SegmentedRow
          label={text.mode}
          options={modeOptions}
          value={mode}
          disabled={disabled}
          onValueChange={(value) => {
            const next = pick(modes, value)
            if (next) onModeChange(next)
          }}
        />
        <SegmentedRow
          label={text.idle}
          description={onDemand ? undefined : text.idleAlwaysOn}
          options={idle}
          value={String(Math.max(0, Math.floor(Number.isFinite(idleTimeout) ? idleTimeout : 0)))}
          disabled={disabled || !onDemand}
          onValueChange={(value) => {
            const seconds = Number(value)
            if (Number.isFinite(seconds)) onIdleTimeoutChange(seconds)
          }}
        />
        <SwitchRow
          label={text.screenOff}
          description={text.screenOffDescription}
          checked={screenOff}
          disabled={disabled}
          onCheckedChange={onScreenOffChange}
        />
        <SwitchRow
          label={text.economy}
          description={text.economyDescription}
          checked={economy}
          disabled={disabled}
          onCheckedChange={onEconomyChange}
        />
      </InspectorGroup>
      <InspectorGroup title={text.controlGroup}>
        <SegmentedRow
          label={text.control}
          description={controlDisabledReason}
          options={controlOptions}
          value={control}
          disabled={disabled || Boolean(controlDisabledReason)}
          onValueChange={(value) => {
            const next = pick(controls, value)
            if (next) onControlChange(next)
          }}
        />
      </InspectorGroup>
    </div>
  )
}

export { DeviceInspector }
