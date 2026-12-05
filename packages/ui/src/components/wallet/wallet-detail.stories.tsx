import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { AppIcon } from "../launcher/app-icon"
import { ActorTag } from "../vault/actor-tag"
import { WalletDetailFooter, WalletDetailHeader } from "./wallet-detail"

const meta = {
  title: "Components/Wallet/WalletDetailHeader",
  component: WalletDetailHeader,
  args: {
    icon: <AppIcon name="Greenleaf Market" color="green" size="lg" />,
    title: "Greenleaf online order",
    subtitle: "Greenleaf Market · EX-2041 · delivered by Parcelo",
  },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof WalletDetailHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithEnd: Story = {
  args: {
    end: (
      <Button size="sm" onClick={fn()}>
        Open
      </Button>
    ),
  },
}

export const NoIconNoSubtitle: Story = { args: { icon: undefined, subtitle: undefined } }

export const LongText: Story = {
  args: { title: text.long, subtitle: text.unbroken },
  render: (args) => (
    <Narrow width={240}>
      <WalletDetailHeader {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <WalletDetailHeader {...args} title="طلب عبر الإنترنت" subtitle="سوق الورقة الخضراء" />
    </div>
  ),
}

export const Footer: Story = {
  render: () => (
    <WalletDetailFooter
      actions={
        <>
          <Button variant="primary" onClick={fn()}>
            Track in app
          </Button>
          <Button onClick={fn()}>Start a return</Button>
        </>
      }
      source={
        <>
          <ActorTag actor="agent" label="Built-in agent" size="sm" />
          <span>read this from a Parcelo notification · 14:00</span>
        </>
      }
    />
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <WalletDetailHeader {...args} />
    </LookGrid>
  ),
}
