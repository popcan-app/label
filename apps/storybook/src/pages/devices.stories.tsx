import {
  Button,
  DeviceInspector,
  DeviceStage,
  DeviceStatePill,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  LauncherGrid,
  Meter,
  SegmentedControl,
  SegmentedControlItem,
  StageBadge,
  StageControls,
  StageOverlay,
  SwitchRow,
  type DeviceControl,
  type DeviceKind,
  type DeviceMode,
  type LauncherSection,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, Ellipsis, Keyboard, Power, RotateCw } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type DeviceId = "pixel" | "tablet" | "daily"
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

const devices: readonly Device[] = [
  {
    id: "pixel",
    name: "Pixel-ish 6.1″",
    short: "Pixel-ish",
    kind: "phone",
    server: "lab.example.net",
    agent: "Claude via MCP",
    storage: { used: 18.4, total: 32 },
    apps: ["Greenleaf Market", "Parcelo", "Chatterly", "Notewise", "Bankly", "Calendar", "FitTrail"],
  },
  {
    id: "tablet",
    name: "Tablet 11″",
    short: "Tablet",
    kind: "tablet",
    server: "lab.example.net",
    agent: "Built-in agent",
    storage: { used: 9.1, total: 64 },
    apps: ["Notewise", "Calendar"],
  },
  {
    id: "daily",
    name: "Daily",
    short: "Daily",
    kind: "phone",
    server: "home-box.test",
    agent: "Built-in agent",
    storage: { used: 18.4, total: 32 },
    apps: ["Chatterly", "Greenleaf Market", "Notewise", "Parcelo", "Bankly", "Calendar"],
  },
]

const initialStatus: Record<DeviceId, DeviceStatus> = { pixel: "online", tablet: "asleep", daily: "online" }

function deviceOf(id: string): Device {
  return devices.find((d) => d.id === id) ?? devices[0]!
}

function launcherOf(device: Device): LauncherSection[] {
  return [{ id: "home", apps: device.apps.map((name) => ({ id: name, name })) }]
}

function Screen({ device }: { device: Device }) {
  return (
    <div className="flex size-full min-h-0 min-w-0 flex-col">
      <div className="flex min-w-0 shrink-0 items-center justify-between gap-2 px-4 pt-2 text-2xs tabular-nums">
        <span>14:20</span>
        <span>5G · 82%</span>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-3">
        <LauncherGrid
          label={`Apps on ${device.name}`}
          sections={launcherOf(device)}
          onOpen={fn()}
          onStop={fn()}
          onUninstall={fn()}
        />
      </div>
    </div>
  )
}

function DeviceDetails({ device, status }: { device: Device; status: DeviceStatus }) {
  const [mode, setMode] = useState<DeviceMode>("on-demand")
  const [idle, setIdle] = useState(900)
  const [screenOff, setScreenOff] = useState(false)
  const [economy, setEconomy] = useState(true)
  const [control, setControl] = useState<DeviceControl>("agent")
  const [inputs, setInputs] = useState({ notifications: true, camera: false, location: false })
  const statePill = useMemo(() => <DeviceStatePill state={status} />, [status])
  const percent = Math.round((device.storage.used / device.storage.total) * 100)
  return (
    <div className="grid min-w-0">
      <InspectorGroup title="Status">
        <KeyValueList>
          <KeyValueRow label="State" value={statePill} />
          <KeyValueRow label="Image" value="Device image 16.2" />
          <KeyValueRow label="Server" value={device.server} mono />
        </KeyValueList>
      </InspectorGroup>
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
      />
      <InspectorGroup title="Phone inputs">
        <SwitchRow
          label="Forward notifications"
          checked={inputs.notifications}
          onCheckedChange={(notifications) => setInputs({ ...inputs, notifications })}
        />
        <SwitchRow
          label="Camera"
          checked={inputs.camera}
          onCheckedChange={(camera) => setInputs({ ...inputs, camera })}
        />
        <SwitchRow
          label="Location"
          checked={inputs.location}
          onCheckedChange={(location) => setInputs({ ...inputs, location })}
        />
      </InspectorGroup>
      <InspectorGroup title="Storage">
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 text-sm">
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
      </InspectorGroup>
    </div>
  )
}

const takeOver = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Take over
  </Button>
)

function DevicesPage({ initial }: { initial: DeviceId }) {
  const [selected, setSelected] = useState<DeviceId>(initial)
  const [status, setStatus] = useState(initialStatus)
  const [sound, setSound] = useState(true)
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
            <DropdownMenuItem onSelect={fn()}>
              <Keyboard aria-hidden />
              Keyboard mode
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
  const inspector = useMemo(() => <DeviceDetails key={device.id} device={device} status={current} />, [device, current])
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
        onScreenshot={fn()}
      />
    ),
    [sound, toggle],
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
        outline={current === "online" ? "agent" : "none"}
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
  args: { initial: "pixel" },
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof DevicesPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Asleep: Story = {
  args: { initial: "tablet" },
}
