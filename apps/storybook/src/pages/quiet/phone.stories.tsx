import {
  Button,
  Callout,
  PhoneScreens,
  ScreenList,
  ScreenPreview,
  ScreenRequest,
  SetupList,
  StatusDot,
  type PhoneScreenItem,
  type SetupItem,
} from "@popcan/ui"
import { sampleApp, SampleScreen } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Accessibility,
  Bell,
  Camera,
  Copy,
  FileText,
  Globe,
  HardDriveDownload,
  Package,
  Power,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Store,
  UserRound,
} from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { QuietContent, QuietPage } from "./content"

const own: PhoneScreenItem = {
  id: "own",
  title: "Your screen",
  app: "Greenleaf Market",
  color: "green",
  state: "own",
}

const screens: PhoneScreenItem[] = [
  own,
  { id: "parcels", title: "Where are my parcels", app: "Parcelo", color: "amber", state: "working" },
  { id: "basket", title: "Order the weekly basket", app: "Greenleaf Market", color: "green", state: "needs-you" },
  { id: "statement", title: "Download the statement", app: "Bankly", color: "teal", state: "needs-you" },
  { id: "checkout", title: "Try the Test Shop checkout", app: "Test Shop", color: "violet", state: "failed" },
]

const setup: SetupItem[] = [
  { id: "internet", label: "Internet", icon: <Globe />, value: "Direct", description: "Two apps go through a VPN" },
  {
    id: "backups",
    label: "Backups",
    icon: <HardDriveDownload />,
    value: "Today 04:00",
    warning: "Save your backup key",
  },
  { id: "permissions", label: "Permissions", icon: <ShieldCheck />, value: "New apps ask you" },
  { id: "android", label: "Android", icon: <Smartphone />, value: "Version 16", description: "61 of 128 GB free" },
  { id: "reading", label: "Reading the screen", icon: <Accessibility />, value: "Hidden" },
  { id: "notifications", label: "Notifications", icon: <Bell />, value: "4 apps are quiet" },
  { id: "new-apps", label: "New apps", icon: <Package />, value: "Google Play and F-Droid" },
  { id: "google", label: "Google services and store", icon: <Store />, value: "On" },
  { id: "profiles", label: "Android profiles", icon: <UserRound />, value: "Main and Work" },
  { id: "copies", label: "Copies and space", icon: <Copy />, value: "2.1 GB" },
  { id: "camera", label: "Camera, microphone and place", icon: <Camera />, value: "Test picture" },
  { id: "services", label: "Services on the phone", icon: <Power />, value: "All working" },
  { id: "logs", label: "Logs", icon: <FileText /> },
].map(({ id, ...item }) => Object.assign(item, { id, href: `#${id}` }))

const signedIn = (
  <Button variant="neutral" onClick={fn()}>
    I have signed in
  </Button>
)

const payment = (
  <>
    <Button variant="ghost" onClick={fn()}>
      Deny
    </Button>
    <Button variant="neutral" onClick={fn()}>
      Allow
    </Button>
  </>
)

const requests: Partial<Record<string, ReturnType<typeof ScreenRequest>>> = {
  statement: (
    <ScreenRequest
      title="Sign in on this screen"
      description="Then the agent carries on by itself."
      actions={signedIn}
    />
  ),
  basket: <ScreenRequest title="Pay €24.90 in Greenleaf Market?" description="11 items" actions={payment} />,
}

const setupLabels = { more: (count: number) => `${count} more: notifications, camera, copies and others` }

function PowerRow({ on }: { on: boolean }) {
  return (
    <div className="-mt-6 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
      <p className="flex min-w-0 flex-1 basis-52 items-center gap-2 text-sm text-muted-foreground">
        <StatusDot status={on ? "ok" : "off"} label={null} />
        {on ? "On. Agents work on their own screens." : "Off since today, 14:20"}
      </p>
      {on ? (
        <span className="flex flex-wrap gap-1.5">
          <Button variant="ghost" className="bg-hover" onClick={fn()}>
            <RotateCw aria-hidden />
            Restart
          </Button>
          <Button variant="ghost" className="bg-hover" onClick={fn()}>
            <Power aria-hidden />
            Turn off
          </Button>
        </span>
      ) : (
        <Button variant="neutral" onClick={fn()}>
          <Power aria-hidden />
          Turn on
        </Button>
      )}
    </div>
  )
}

const setupList = <SetupList title="Setup" items={setup} labels={setupLabels} />

function PhonePage({ start = "own", list = screens }: { start?: string; list?: readonly PhoneScreenItem[] }) {
  const [chosen, setChosen] = useState(start)
  const rows = useMemo(
    () => (
      <section className="grid min-w-0 gap-1.5">
        <h2 className="text-title font-medium">Screens</h2>
        <ScreenList screens={list} value={chosen} onValueChange={setChosen} />
      </section>
    ),
    [list, chosen],
  )
  const preview = useMemo(() => {
    const now = list.find((screen) => screen.id === chosen) ?? own
    const task = now.state !== "own"
    return (
      <ScreenPreview
        title={now.title}
        outline={task ? "agent" : "none"}
        onOpenTask={task ? fn() : undefined}
        request={requests[now.id]}
      >
        <SampleScreen paint={sampleApp("fjord").paint} title={now.app} />
      </ScreenPreview>
    )
  }, [list, chosen])
  return (
    <QuietPage page="phone">
      <QuietContent title="Phone">
        <PowerRow on />
        <PhoneScreens list={rows} preview={preview}>
          {setupList}
        </PhoneScreens>
      </QuietContent>
    </QuietPage>
  )
}

function PhoneOff() {
  return (
    <QuietPage page="phone" phoneOn={false}>
      <QuietContent title="Phone">
        <PowerRow on={false} />
        <Callout tone="neutral" title="It stays off until you turn it on">
          Also after a restart of the server. Calls inside apps do not ring, and tasks that need the phone wait.
        </Callout>
        {setupList}
      </QuietContent>
    </QuietPage>
  )
}

const onlyOwn = [own]

const meta = {
  title: "Pages/Phone",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <PhonePage /> }

export const SignInRequest: Story = { render: () => <PhonePage start="statement" /> }

export const PaymentRequest: Story = { render: () => <PhonePage start="basket" /> }

export const NoTasks: Story = { render: () => <PhonePage list={onlyOwn} /> }

export const TurnedOff: Story = { render: () => <PhoneOff /> }
