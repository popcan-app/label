import { LookGrid, Narrow, repeatedLandmarks, sampleApp, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Ellipsis } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { CountBadge } from "../count-badge"
import { AppHeader, AppTabs, AppUpdateLink } from "./app-header"
import { appStates } from "./app-state"

const tabs = [
  { id: "now", label: "Now" },
  { id: "permissions", label: "Permissions" },
  { id: "history", label: "History" },
  { id: "app", label: "App", badge: <CountBadge count={1} label="1 update" tone="neutral" /> },
]

function Tabs({ initial = "now" }: { initial?: string }) {
  const [tab, setTab] = useState(initial)
  return <AppTabs label="Greenleaf" tabs={tabs} value={tab} onValueChange={setTab} />
}

const longUpdate = <AppUpdateLink label={`Update to ${text.unbroken}`} />

const app = { paint: sampleApp("greenleaf").paint }

const meta = {
  title: "Components/Apps/AppHeader",
  component: AppHeader,
  args: {
    title: "Greenleaf",
    app,
    state: "agent",
    back: { onClick: fn() },
    update: <AppUpdateLink label="Update to 24.13.0" onClick={fn()} />,
    tabs: <Tabs />,
    actions: (
      <IconButton label="More" onClick={fn()}>
        <Ellipsis aria-hidden />
      </IconButton>
    ),
  },
  argTypes: { state: { control: "select", options: appStates } },
} satisfies Meta<typeof AppHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const PlainPage: Story = {
  args: {
    title: "Updates",
    subtitle: "4 updates",
    app: undefined,
    state: undefined,
    update: undefined,
    tabs: undefined,
    actions: undefined,
  },
}

export const AlwaysBack: Story = {
  args: { back: { href: "#search", always: true }, tabs: undefined, update: undefined },
}

export const AllStates: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <div className="grid gap-3">
      {appStates.map((state) => (
        <AppHeader key={state} {...args} state={state} update={undefined} />
      ))}
    </div>
  ),
}

export const Phone: Story = {
  render: (args) => (
    <div className="@container/phone-layout w-95 max-w-full">
      <AppHeader {...args} />
    </div>
  ),
}

export const LongText: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <Narrow width={360}>
      <AppHeader {...args} title={text.long} update={longUpdate} />
      <AppHeader {...args} title={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="@container/phone-layout">
      <AppHeader {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AppHeader {...args} />
    </LookGrid>
  ),
}
