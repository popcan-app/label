import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Gauge } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { DropdownMenuItem } from "../dropdown-menu"
import { VpnConnectionCard, type VpnStatus } from "./vpn-connection-card"

const meta = {
  title: "Components/Network/VpnConnectionCard",
  component: VpnConnectionCard,
  args: {
    name: "Home router",
    kind: "WireGuard · manual",
    badge: "LAN",
    endpoint: "vpn.home.example:51820",
    status: "online",
    statusText: "Connected · 12 ms",
    handshake: "14 s ago",
    received: "1.4 GB",
    sent: "220 MB",
    routes: ["Tablet 11″", "StreamBox", "Bankly"],
    onConnect: fn(),
    onDisconnect: fn(),
    onEdit: fn(),
    onRemove: fn(),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof VpnConnectionCard>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [status, setStatus] = useState<VpnStatus>("offline")
  return (
    <VpnConnectionCard
      name="Travel exit"
      endpoint="exit.example.net:51820"
      status={status}
      statusText={status === "online" ? "Connected" : status === "connecting" ? "Connecting…" : "Off"}
      onConnect={() => setStatus("online")}
      onDisconnect={() => setStatus("offline")}
    />
  )
}

export const Online: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Connecting: Story = { args: { status: "connecting", statusText: "Connecting…", handshake: undefined } }

export const Offline: Story = {
  args: { status: "offline", statusText: "Off", handshake: undefined, received: undefined, sent: undefined },
}

export const Error: Story = {
  args: { status: "error", statusText: "No handshake for 3 min · check the endpoint", handshake: "3 min ago" },
}

export const Disabled: Story = { args: { disabled: true } }

export const NoRoutes: Story = { args: { routes: [] } }

export const ManyRoutes: Story = { args: { routes: many(20, (index) => `App ${index + 1}`) } }

export const ExtraMenuItems: Story = {
  args: {
    menuItems: (
      <DropdownMenuItem onSelect={fn()}>
        <Gauge aria-hidden />
        Speed test
      </DropdownMenuItem>
    ),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <VpnConnectionCard
        {...args}
        name={text.long}
        endpoint={`${text.unbroken}.example:51820`}
        routes={[text.unbroken]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <VpnConnectionCard {...args} name="جهاز التوجيه المنزلي" statusText="متصل" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <VpnConnectionCard {...args} />
    </LookGrid>
  ),
}
