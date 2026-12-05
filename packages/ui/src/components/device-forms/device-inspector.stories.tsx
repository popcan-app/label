import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DeviceInspector } from "./device-inspector"
import type { KeyboardMode } from "../device/stage-controls-state"
import type { DeviceControl, DeviceMode } from "./device-text"

const meta = {
  title: "Components/DeviceForms/DeviceInspector",
  component: DeviceInspector,
  args: {
    mode: "on-demand",
    onModeChange: fn(),
    idleTimeout: 900,
    onIdleTimeoutChange: fn(),
    screenOff: false,
    onScreenOffChange: fn(),
    economy: true,
    onEconomyChange: fn(),
    control: "agent",
    onControlChange: fn(),
    keyboardMode: "device",
    onKeyboardModeChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-sm rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof DeviceInspector>

export default meta
type Story = StoryObj<typeof meta>

const retry = { attempts: 3, reason: "the image did not boot in time", nextAttemptAt: 1_764_857_100_000 }

function InspectorDemo() {
  const [mode, setMode] = useState<DeviceMode>("on-demand")
  const [idle, setIdle] = useState(1800)
  const [screenOff, setScreenOff] = useState(false)
  const [economy, setEconomy] = useState(false)
  const [control, setControl] = useState<DeviceControl>("you")
  const [keyboardMode, setKeyboardMode] = useState<KeyboardMode>("device")
  return (
    <DeviceInspector
      mode={mode}
      onModeChange={setMode}
      idleTimeout={idle}
      onIdleTimeoutChange={setIdle}
      screenOff={screenOff}
      onScreenOffChange={setScreenOff}
      economy={economy}
      onEconomyChange={setEconomy}
      control={control}
      onControlChange={setControl}
      keyboardMode={keyboardMode}
      onKeyboardModeChange={setKeyboardMode}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = {
  render: () => <InspectorDemo />,
}

export const AsInThePanel: Story = {
  args: {
    mode: "eco",
    idleTimeout: undefined,
    onIdleTimeoutChange: undefined,
    screenOff: undefined,
    onScreenOffChange: undefined,
    economy: undefined,
    onEconomyChange: undefined,
  },
}

export const Eco: Story = {
  args: { mode: "eco" },
}

export const AlwaysOn: Story = {
  args: { mode: "always-on" },
}

export const CustomIdleValue: Story = {
  args: { idleTimeout: 2700 },
}

export const Retrying: Story = {
  args: { retry, onRetryNow: fn() },
}

export const RetryPending: Story = {
  args: { retry, onRetryNow: fn(), retryPending: true },
}

export const ControlLocked: Story = {
  args: { controlDisabledReason: "An agent run holds the device until it finishes." },
}

export const KeyboardPassthrough: Story = {
  args: { keyboardMode: "passthrough" },
}

export const KeyboardUnavailable: Story = {
  args: { keyboardDisabledReason: "The device is asleep. Wake it to type." },
}

export const Disabled: Story = {
  args: { disabled: true, retry, onRetryNow: fn() },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <DeviceInspector
        {...args}
        retry={{ attempts: 12, reason: `${text.long} ${text.unbroken}`, nextAttemptAt: 0 }}
        controlDisabledReason={text.long}
        keyboardDisabledReason={`${text.long} ${text.unbroken}`}
      />
    </Narrow>
  ),
}

export const HostileReason: Story = {
  args: { retry: { attempts: 1, reason: "<img src=x onerror=alert(1)> ‮euqs", nextAttemptAt: Number.NaN } },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DeviceInspector
        {...args}
        text={{ keyboard: "لوحة المفاتيح", keyboardModes: { device: "على الشاشة", passthrough: "لوحة مفاتيحك" } }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DeviceInspector {...args} retry={retry} />
    </LookGrid>
  ),
}
