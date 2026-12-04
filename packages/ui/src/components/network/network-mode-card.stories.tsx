import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { NetworkModeCard, type NetworkMode } from "./network-mode-card"

const meta = {
  title: "Components/Network/NetworkModeCard",
  component: NetworkModeCard,
  args: { title: "How traffic leaves", value: "direct", onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof NetworkModeCard>

export default meta
type Story = StoryObj<typeof meta>

const details = {
  vpn: <span className="text-muted-foreground">Example VPN · Amsterdam</span>,
}

function ModeDemo() {
  const [mode, setMode] = useState<NetworkMode>("vpn")
  return (
    <NetworkModeCard
      title="How traffic leaves"
      description="Applies to every app on this device"
      value={mode}
      onValueChange={setMode}
      details={details}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <ModeDemo /> }

export const Pending: Story = { args: { value: "direct", pending: "vpn" } }

export const Disabled: Story = { args: { disabled: true } }

export const UnavailableMode: Story = {
  args: { disabledModes: ["vpn"], text: { vpn: { description: "Add a VPN connection first" } } },
}

export const TwoModes: Story = { args: { modes: ["direct", "offline"], value: "offline" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <NetworkModeCard
        {...args}
        title={text.long}
        description={text.unbroken}
        text={{ direct: { label: text.unbroken, description: text.long } }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NetworkModeCard
        {...args}
        title="كيف تخرج حركة المرور"
        text={{
          direct: { label: "مباشر", description: "عبر اتصال الخادم" },
          vpn: { label: "شبكة خاصة", description: "عبر اتصال VPN" },
          offline: { label: "دون اتصال", description: "لا شيء يخرج من الجهاز" },
        }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NetworkModeCard {...args} value="vpn" />
    </LookGrid>
  ),
}
