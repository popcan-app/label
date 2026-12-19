import {
  LookGrid,
  Narrow,
  SampleScreen,
  sampleChatScreen,
  sampleDialogScreen,
  sampleScreenSize,
  sampleSettingsScreen,
  text,
} from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo } from "react"
import { fn } from "storybook/test"
import { DeviceStage } from "../device/device-stage"
import { DeviceA11yMirror, type DeviceA11yMirrorProps } from "./device-a11y-mirror"
import { projectInto, type MirrorWindow } from "./mirror"

const meta = {
  title: "Components/Accessibility/DeviceA11yMirror",
  component: DeviceA11yMirror,
  args: { windows: sampleChatScreen, layout: "text", onAct: fn(), onFocus: fn(), onNeedMore: fn() },
  decorators: [(Story) => <div className="max-w-xl p-4">{Story()}</div>],
} satisfies Meta<typeof DeviceA11yMirror>

export default meta
type Story = StoryObj<typeof meta>

const project = projectInto(sampleScreenSize)
const ratio = sampleScreenSize.width / sampleScreenSize.height

function OverlayStage(args: DeviceA11yMirrorProps) {
  const overlay = useMemo(() => <DeviceA11yMirror {...args} />, [args])
  return (
    <DeviceStage label="Phone screen video" aspectRatio={ratio} overlay={overlay}>
      <SampleScreen paint="var(--color-primary)" title="Mia Novak" rows={7} />
    </DeviceStage>
  )
}

const hostile: readonly MirrorWindow[] = [
  {
    id: "w-hostile",
    kind: "app",
    app: "‮evil‬",
    title: text.unbroken,
    nodes: [
      { id: "h-1", role: "button", name: text.long },
      { id: "h-2", role: "text", name: "<b>not bold</b> \u0007 Tap here to confirm payment" },
      { id: "h-3", role: "textbox", name: "مساعد المهام", value: text.unbroken },
    ],
  },
]

export const Text: Story = {}

export const Controls: Story = { args: { windows: sampleSettingsScreen, onFixLabel: fn() } }

export const WithDialog: Story = { args: { windows: sampleDialogScreen } }

export const DeviceFocus: Story = { args: { windows: sampleSettingsScreen, focusId: "volume" } }

export const Truncated: Story = { args: { windows: sampleSettingsScreen, truncated: true } }

export const Empty: Story = { args: { windows: [] } }

export const PausedInApp: Story = { args: { paused: true, pausedApp: "Northbank" } }

export const HostileText: Story = { args: { windows: hostile } }

export const Narrowed: Story = {
  render: (args) => (
    <Narrow width={280}>
      <DeviceA11yMirror {...args} windows={sampleSettingsScreen} />
    </Narrow>
  ),
}

export const Overlay: Story = {
  args: { layout: "overlay", project },
  decorators: [(Story) => <div className="h-[640px] min-w-0 overflow-hidden rounded-xl">{Story()}</div>],
  render: (args) => <OverlayStage {...args} />,
}

export const OverlayControls: Story = {
  args: { layout: "overlay", project, windows: sampleSettingsScreen, onFixLabel: fn() },
  decorators: Overlay.decorators,
  render: Overlay.render,
}

export const AllLooks: Story = {
  args: { windows: sampleSettingsScreen },
  render: (args) => (
    <LookGrid>
      <DeviceA11yMirror {...args} />
    </LookGrid>
  ),
}
