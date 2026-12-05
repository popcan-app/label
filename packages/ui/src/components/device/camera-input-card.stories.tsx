import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CameraInputCard, type CameraInputMode, type CameraInputStatus } from "./camera-input-card"

const meta = {
  title: "Components/Device/CameraInputCard",
  component: CameraInputCard,
  args: {
    mode: "test-card",
    status: "idle",
    camera: "back",
    onModeChange: fn(),
    onCameraChange: fn(),
    onChooseFile: fn(),
    onStart: fn(),
    onStop: fn(),
  },
  decorators: [(Story) => <div className="max-w-80">{Story()}</div>],
} satisfies Meta<typeof CameraInputCard>

export default meta
type Story = StoryObj<typeof meta>

const livePreview = (
  <span className="grid size-full place-content-center bg-linear-160 from-wallpaper-from via-wallpaper-via to-wallpaper-to text-xs text-stage-foreground">
    Browser camera
  </span>
)

function Demo() {
  const [mode, setMode] = useState<CameraInputMode>("test-card")
  const [status, setStatus] = useState<CameraInputStatus>("idle")
  const [camera, setCamera] = useState("back")
  const [file, setFile] = useState<string | undefined>()
  return (
    <CameraInputCard
      mode={mode}
      onModeChange={(next) => {
        setMode(next)
        setStatus("idle")
      }}
      status={status}
      camera={camera}
      onCameraChange={setCamera}
      fileName={file}
      onChooseFile={() => setFile("receipt-qr.png")}
      preview={status === "active" && mode === "live" ? livePreview : undefined}
      onStart={() => setStatus("active")}
      onStop={() => setStatus("idle")}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const TestCardActive: Story = { args: { status: "active" } }

export const NoPicture: Story = { args: { mode: "none", status: "active" } }

export const FileNotChosen: Story = { args: { mode: "file" } }

export const FileVideo: Story = {
  args: { mode: "file", fileName: "walkthrough.mp4", fileKind: "video", status: "active" },
}

export const LiveActive: Story = { args: { mode: "live", status: "active", preview: livePreview } }

export const LiveIdle: Story = { args: { mode: "live" } }

export const Starting: Story = { args: { mode: "live", pending: true } }

export const PermissionDenied: Story = { args: { mode: "live", status: "denied" } }

export const Failed: Story = {
  args: { mode: "live", status: "error", errorReason: "The browser camera disconnected." },
}

export const OneCamera: Story = { args: { cameras: [{ id: "back", label: "Back" }] } }

export const Disabled: Story = { args: { disabledReason: "Wake the device to change its camera." } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <CameraInputCard
        {...args}
        mode="file"
        status="error"
        fileName={`${text.unbroken}.png`}
        errorReason={text.long}
        disabledReason={text.long}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CameraInputCard {...args} labels={{ title: "إدخال الكاميرا" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CameraInputCard {...args} mode="live" status="denied" />
    </LookGrid>
  ),
}
