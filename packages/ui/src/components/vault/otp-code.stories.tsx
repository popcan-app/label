import { LookGrid, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useEffect, useState } from "react"
import { fn } from "storybook/test"
import { OtpCode } from "./otp-code"

const issuedAt = 1_764_000_000_000

const meta = {
  title: "Components/Vault/OtpCode",
  component: OtpCode,
  args: { code: "482113", issuedAt, now: issuedAt + 12_000, period: 30, onCopy: fn() },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof OtpCode>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EightDigits: Story = { args: { code: "48211390", period: 60 } }

export const AlmostExpired: Story = { args: { now: issuedAt + 27_500 } }

export const Expired: Story = { args: { now: issuedAt + 31_000 } }

export const Invalid: Story = { args: { code: "" } }

export const Copied: Story = { args: { copied: true } }

export const NoCopy: Story = { args: { onCopy: undefined } }

function LiveDemo() {
  const [now, setNow] = useState(issuedAt)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const timer = setInterval(
      () => setNow((value) => (value + 1000 >= issuedAt + 30_000 ? issuedAt : value + 1000)),
      1000,
    )
    return () => clearInterval(timer)
  }, [])
  return <OtpCode code="907215" issuedAt={issuedAt} now={now} copied={copied} onCopy={() => setCopied(true)} />
}

export const Live: Story = { render: () => <LiveDemo /> }

export const Narrowed: Story = {
  render: (args) => (
    <Narrow width={140}>
      <OtpCode {...args} code="48211390" />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <OtpCode {...args} label="رمز لمرة واحدة" secondsLabel={(seconds) => `${seconds} ثانية متبقية`} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <OtpCode {...args} />
      <OtpCode {...args} now={issuedAt + 28_000} />
    </LookGrid>
  ),
}
