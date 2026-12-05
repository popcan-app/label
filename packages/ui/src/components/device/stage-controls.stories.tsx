import { LookGrid, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { StageControls } from "./stage-controls"

const meta = {
  title: "Components/Device/StageControls",
  component: StageControls,
  args: {
    onBack: fn(),
    onHome: fn(),
    onRecents: fn(),
    onSoundChange: fn(),
    onVolumeUp: fn(),
    onVolumeDown: fn(),
    onPower: fn(),
    onRotate: fn(),
    onKeyboardModeChange: fn(),
    onClipboardPaste: fn(),
    onClipboardCopy: fn(),
    onScreenshot: fn(),
    onFullscreenChange: fn(),
  },
  decorators: [(Story) => <div className="grid place-items-center rounded-xl bg-stage p-6">{Story()}</div>],
  parameters: { docs: { story: { inline: false, height: "420px" } } },
} satisfies Meta<typeof StageControls>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Muted: Story = { args: { sound: false } }

export const KeyboardAndFullscreenOn: Story = { args: { keyboardMode: "passthrough", fullscreen: true } }

export const AllDisabled: Story = { args: { disabledReason: "The device is asleep" } }

export const SomeDisabled: Story = {
  args: {
    disabledReasons: {
      rotate: "This app is locked to portrait",
      clipboardCopy: "The device clipboard is empty",
      recents: "The agent is driving",
    },
  },
}

export const WithoutHandlers: Story = {
  args: {
    onVolumeUp: undefined,
    onVolumeDown: undefined,
    onPower: undefined,
    onRotate: undefined,
    onKeyboardModeChange: undefined,
    onClipboardPaste: undefined,
    onClipboardCopy: undefined,
    onScreenshot: undefined,
    onFullscreenChange: undefined,
  },
}

export const LongLabels: Story = {
  render: (args) => (
    <Narrow width={160}>
      <StageControls {...args} />
    </Narrow>
  ),
  args: { disabledReasons: { power: "Power is handled by the host while the update to device image 16.2 runs" } },
}

const onDemoBack = fn()
const onDemoHome = fn()
const onDemoRecents = fn()

function ToggleDemo() {
  const [sound, setSound] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  return (
    <StageControls
      sound={sound}
      onSoundChange={setSound}
      fullscreen={fullscreen}
      onFullscreenChange={setFullscreen}
      onBack={onDemoBack}
      onHome={onDemoHome}
      onRecents={onDemoRecents}
    />
  )
}

export const Interactive: Story = { render: () => <ToggleDemo /> }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StageControls
        {...args}
        dir="rtl"
        label="عناصر التحكم"
        labels={{ back: "رجوع", home: "الرئيسية", recents: "الأخيرة", sound: "الصوت", more: "المزيد" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid place-items-center rounded-xl bg-stage p-3">
        <StageControls {...args} />
      </div>
    </LookGrid>
  ),
}
