import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { DeviceCode } from "./device-code"

const meta = {
  title: "Components/Agent/DeviceCode",
  component: DeviceCode,
  args: {
    userCode: "WDJB-MJHT",
    verificationUrl: "https://login.example.com/device",
    now: 0,
    expiresAt: 872_000,
    onCopy: fn(),
    onCancel: fn(),
    onRestart: fn(),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof DeviceCode>

export default meta
type Story = StoryObj<typeof meta>

export const Waiting: Story = {}

export const Copied: Story = { args: { copied: true } }

export const NotWaiting: Story = { args: { waiting: false } }

export const LongTimer: Story = { args: { expiresAt: 5_400_000 } }

export const Expired: Story = { args: { expiresAt: 0 } }

export const UnsafeUrl: Story = { args: { verificationUrl: "javascript:alert(1)" } }

export const HostileCode: Story = { args: { userCode: "<img src=x onerror=alert(1)>" } }

export const LongText: Story = {
  args: {
    verificationUrl: `https://login.example.com/${text.unbroken}`,
    instruction: text.long,
    userCode: text.unbroken,
  },
  render: (args) => (
    <Narrow width={220}>
      <DeviceCode {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { instruction: "افتح صفحة تسجيل الدخول وأدخل هذا الرمز", waitingLabel: "في انتظارك" },
  render: (args) => (
    <div dir="rtl">
      <DeviceCode {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DeviceCode {...args} />
    </LookGrid>
  ),
}
