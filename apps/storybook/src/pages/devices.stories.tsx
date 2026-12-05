import {
  Button,
  CameraInputCard,
  DeviceInspector,
  DeviceStage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  InspectorBox,
  InspectorGroup,
  KeyValueRow,
  LauncherGrid,
  Meter,
  SegmentedControl,
  SegmentedControlItem,
  StageBadge,
  StageControls,
  StageOverlay,
  StatusDot,
  SwitchRow,
  type AppColor,
  type CameraInputMode,
  type CameraInputStatus,
  type DeviceControl,
  type DeviceKind,
  type DeviceMode,
  type KeyboardMode,
  type LauncherSection,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, Ellipsis, Power, RotateCw } from "lucide-react"
import { useCallback, useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type DeviceId = "phone" | "tablet" | "daily"
type DeviceStatus = "online" | "asleep"

interface Device {
  id: DeviceId
  name: string
  short: string
  kind: DeviceKind
  server: string
  agent: string
  storage: { used: number; total: number }
  apps: readonly string[]
}

const catalog: Record<string, { name: string; color: AppColor }> = {
  G: { name: "Greenleaf Market", color: "green" },
  P: { name: "Parcelo", color: "amber" },
  C: { name: "Chatterly", color: "blue" },
  N: { name: "Notewise", color: "yellow" },
  T: { name: "Test Shop", color: "violet" },
  B: { name: "Bankly", color: "teal" },
  K: { name: "Calendar", color: "orange" },
  F: { name: "FitTrail", color: "pink" },
}

const devices: readonly Device[] = [
  {
    id: "phone",
    name: "Phone 6.1″",
    short: "Phone",
    kind: "phone",
    server: "lab.example.net",
    agent: "Claude via MCP",
    storage: { used: 18.4, total: 32 },
    apps: ["G", "P", "C", "N", "B", "K", "F"],
  },
  {
    id: "tablet",
    name: "Tablet 11″",
    short: "Tablet",
    kind: "tablet",
    server: "lab.example.net",
    agent: "Built-in agent",
    storage: { used: 9.1, total: 64 },
    apps: ["N", "T", "K"],
  },
  {
    id: "daily",
    name: "Daily",
    short: "Daily",
    kind: "phone",
    server: "home-box.test",
    agent: "Built-in agent",
    storage: { used: 18.4, total: 32 },
    apps: ["C", "G", "N", "P", "B", "K"],
  },
]

const initialStatus: Record<DeviceId, DeviceStatus> = { phone: "online", tablet: "asleep", daily: "online" }

function deviceOf(id: string): Device {
  return devices.find((d) => d.id === id) ?? devices[0]!
}

function launcherOf(device: Device): LauncherSection[] {
  return [
    {
      id: "home",
      apps: device.apps.map((key) => {
        const app = catalog[key] ?? { name: key, color: "slate" as const }
        return { id: key, name: app.name, color: app.color }
      }),
    },
  ]
}

function Screen({ device }: { device: Device }) {
  return (
    <div className="flex size-full min-h-0 min-w-0 flex-col bg-linear-160 from-wallpaper-from via-wallpaper-via via-60% to-wallpaper-to text-stage-foreground">
      <div className="flex min-w-0 shrink-0 items-center justify-between gap-2 px-4.5 pt-2.5 pb-1 text-2xs tabular-nums opacity-85">
        <span>14:20</span>
        <span>5G · 82%</span>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-3 py-4.5">
        <LauncherGrid
          label={`Apps on ${device.name}`}
          variant="screen"
          columns={device.kind === "tablet" ? 6 : 4}
          sections={launcherOf(device)}
          onOpen={fn()}
          onStop={fn()}
          onUninstall={fn()}
        />
      </div>
    </div>
  )
}

const statusValue: Record<DeviceStatus, ReactNode> = {
  online: (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <StatusDot status="ok" label={null} />
      Online
    </span>
  ),
  asleep: (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <StatusDot status="off" label={null} />
      Asleep
    </span>
  ),
}

function DeviceDetails({
  device,
  status,
  keyboardMode,
  onKeyboardModeChange,
}: {
  device: Device
  status: DeviceStatus
  keyboardMode: KeyboardMode
  onKeyboardModeChange: (mode: KeyboardMode) => void
}) {
  const [mode, setMode] = useState<DeviceMode>("eco")
  const [control, setControl] = useState<DeviceControl>("agent")
  const [inputs, setInputs] = useState({ notifications: true, location: false })
  const [cameraMode, setCameraMode] = useState<CameraInputMode>("test-card")
  const [cameraStatus, setCameraStatus] = useState<CameraInputStatus>("idle")
  const [camera, setCamera] = useState("back")
  const [cameraFile, setCameraFile] = useState<string | undefined>()
  const details = useMemo(
    () => (
      <>
        <KeyValueRow label="Status" value={statusValue[status]} />
        <KeyValueRow label="Image" value="Device image 16.2" />
        <KeyValueRow label="Server" value={device.server} mono />
      </>
    ),
    [status, device.server],
  )
  const percent = Math.round((device.storage.used / device.storage.total) * 100)
  return (
    <DeviceInspector
      mode={mode}
      onModeChange={setMode}
      details={details}
      control={control}
      onControlChange={setControl}
      keyboardMode={keyboardMode}
      onKeyboardModeChange={onKeyboardModeChange}
      keyboardDisabledReason={status === "asleep" ? "Wake the device to type on it." : undefined}
    >
      <InspectorGroup title="Phone inputs">
        <InspectorBox>
          <SwitchRow
            label="Forward notifications"
            checked={inputs.notifications}
            onCheckedChange={(notifications) => setInputs({ ...inputs, notifications })}
          />
          <SwitchRow
            label="Location"
            checked={inputs.location}
            onCheckedChange={(location) => setInputs({ ...inputs, location })}
          />
        </InspectorBox>
      </InspectorGroup>
      <InspectorGroup>
        <CameraInputCard
          mode={cameraMode}
          onModeChange={(next) => {
            setCameraMode(next)
            setCameraStatus("idle")
          }}
          status={cameraStatus}
          camera={camera}
          onCameraChange={setCamera}
          fileName={cameraFile}
          onChooseFile={() => setCameraFile("receipt-qr.png")}
          onStart={() => setCameraStatus("active")}
          onStop={() => setCameraStatus("idle")}
          disabledReason={status === "asleep" ? "Wake the device to change its camera." : undefined}
        />
      </InspectorGroup>
      <InspectorGroup title="Storage">
        <InspectorBox>
          <div className="grid gap-1.5">
            <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
              <span className="min-w-0 tabular-nums">
                {device.storage.used} of {device.storage.total} GB
              </span>
              <span className="min-w-0 text-muted-foreground">8 databases</span>
            </div>
            <Meter
              value={percent}
              label={`Storage on ${device.name}`}
              valueText={`${device.storage.used} of ${device.storage.total} GB`}
              thresholds={{ warn: 0.8, danger: 0.95 }}
            />
          </div>
        </InspectorBox>
      </InspectorGroup>
    </DeviceInspector>
  )
}

const takeOver = (
  <Button size="sm" variant="flat" onClick={fn()}>
    Take over
  </Button>
)

function DevicesPage({ initial }: { initial: DeviceId }) {
  const [selected, setSelected] = useState<DeviceId>(initial)
  const [status, setStatus] = useState(initialStatus)
  const [sound, setSound] = useState(true)
  const [keyboardMode, setKeyboardMode] = useState<KeyboardMode>("device")
  const device = deviceOf(selected)
  const current = status[selected]
  const toggle = useCallback(
    () => setStatus((s) => ({ ...s, [selected]: s[selected] === "asleep" ? "online" : "asleep" })),
    [selected],
  )
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="Device" value={selected} onValueChange={(value) => setSelected(deviceOf(value).id)}>
        {devices.map((d) => (
          <SegmentedControlItem key={d.id} value={d.id}>
            {d.short}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    ),
    [selected],
  )
  const actions = useMemo(
    () => (
      <>
        <IconButton label="Power" onClick={toggle}>
          <Power aria-hidden />
        </IconButton>
        <IconButton label="Take snapshot" onClick={fn()}>
          <Camera aria-hidden />
        </IconButton>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label="More">
              <Ellipsis aria-hidden />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={fn()}>
              <RotateCw aria-hidden />
              Rotate
            </DropdownMenuItem>
            <DropdownMenuItem shortcut="⌘S" onSelect={fn()}>
              <Camera aria-hidden />
              Screenshot
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={fn()}>
              <Power aria-hidden />
              Restart
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    ),
    [toggle],
  )
  const inspector = useMemo(
    () => (
      <DeviceDetails
        key={device.id}
        device={device}
        status={current}
        keyboardMode={keyboardMode}
        onKeyboardModeChange={setKeyboardMode}
      />
    ),
    [device, current, keyboardMode],
  )
  const badge = useMemo(
    () => (current === "online" ? <StageBadge driver="agent" agent={device.agent} action={takeOver} /> : undefined),
    [current, device.agent],
  )
  const overlay = useMemo(
    () =>
      current === "asleep" ? (
        <StageOverlay state="asleep" description="The screen and encoder are off." onWake={toggle} />
      ) : undefined,
    [current, toggle],
  )
  const controls = useMemo(
    () => (
      <StageControls
        onBack={fn()}
        onHome={fn()}
        onRecents={fn()}
        sound={sound}
        onSoundChange={setSound}
        onPower={toggle}
        onRotate={fn()}
        keyboardMode={keyboardMode}
        onKeyboardModeChange={setKeyboardMode}
        onScreenshot={fn()}
      />
    ),
    [sound, toggle, keyboardMode],
  )
  return (
    <PageShell
      section="devices"
      title={device.name}
      subtitle={device.server}
      tabs={tabs}
      actions={actions}
      inspector={inspector}
      inspectorLabel="Device details"
      status={`${device.name}: ${current}`}
    >
      <DeviceStage
        key={device.id}
        label={`${device.name} screen`}
        kind={device.kind}
        badge={badge}
        overlay={overlay}
        controls={controls}
      >
        {current === "online" ? <Screen device={device} /> : null}
      </DeviceStage>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Devices",
  component: DevicesPage,
  args: { initial: "phone" },
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof DevicesPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Asleep: Story = {
  args: { initial: "tablet" },
}
