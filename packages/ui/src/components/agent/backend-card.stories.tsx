import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HardDrive } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { BackendCard } from "./backend-card"
import { DeviceCode } from "./device-code"

const meta = {
  title: "Components/Agent/BackendCard",
  component: BackendCard,
  args: { name: "Claude", via: "Subscription sign-in", status: "connected" },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof BackendCard>

export default meta
type Story = StoryObj<typeof meta>

const connectedActions = (
  <>
    <Button size="sm" onClick={fn()}>
      Test
    </Button>
    <span className="flex-1" />
    <Button size="sm" variant="danger-ghost" onClick={fn()}>
      Disconnect
    </Button>
  </>
)
const signInAction = (
  <Button size="sm" variant="primary" onClick={fn()}>
    Sign in
  </Button>
)
const setUpAction = (
  <Button size="sm" onClick={fn()}>
    Set up
  </Button>
)
const deviceCode = (
  <DeviceCode
    userCode="WDJB-MJHT"
    verificationUrl="https://login.example.com/device"
    now={0}
    expiresAt={872_000}
    onCopy={fn()}
    onCancel={fn()}
  />
)
const serverIcon = <HardDrive />

export const Connected: Story = {
  args: {
    isDefault: true,
    model: "claude-opus-5-5",
    usage: { value: 3.2, max: 20, label: "This month", valueText: "$3.20 of $20" },
    actions: connectedActions,
  },
}

export const NearLimit: Story = {
  args: {
    model: "claude-sonnet-5-5",
    usage: { value: 19.4, max: 20, label: "This month", valueText: "$19.40 of $20" },
    actions: connectedActions,
  },
}

export const NeedsSignIn: Story = {
  args: {
    name: "Codex",
    status: "signin",
    note: "Sign in with your subscription. Popcan never sees your password.",
    actions: signInAction,
  },
}

export const SigningIn: Story = { args: { name: "Codex", status: "signing", children: deviceCode } }

export const Off: Story = {
  args: {
    name: "Local model",
    via: "OpenAI-compatible at llm.example.test",
    status: "off",
    icon: serverIcon,
    note: "Point it at any OpenAI-compatible server on your network.",
    actions: setUpAction,
  },
}

export const Failed: Story = {
  args: { status: "error", note: "The last request was refused. Sign in again.", actions: signInAction },
}

export const LongText: Story = {
  args: { name: text.unbroken, via: text.long, model: text.unbroken, note: text.long, isDefault: true },
  render: (args) => (
    <Narrow width={240}>
      <BackendCard {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { via: "تسجيل الدخول بالاشتراك", statusLabels: { connected: "متصل" }, model: "claude-opus-5-5" },
  render: (args) => (
    <div dir="rtl">
      <BackendCard {...args} />
    </div>
  ),
}

export const Grid: Story = {
  render: () => (
    <div className="grid w-[40rem] grid-cols-2 gap-3">
      <BackendCard name="Claude" via="Subscription sign-in" status="connected" isDefault model="claude-opus-5-5" />
      <BackendCard name="Codex" via="Subscription sign-in" status="signin" actions={signInAction} />
      <BackendCard name="Anthropic API" via="API key from the vault" status="connected" model="claude-sonnet-5-5" />
      <BackendCard name="Local model" via="llm.example.test" status="off" icon={serverIcon} actions={setUpAction} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { model: "claude-opus-5-5", usage: { value: 3.2, max: 20, label: "This month", valueText: "$3.20 of $20" } },
  render: (args) => (
    <LookGrid>
      <BackendCard {...args} />
    </LookGrid>
  ),
}
