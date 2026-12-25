import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ShoppingBasket } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { IconTile } from "../icon-tile"
import { NeedsYouAction } from "../needs-you"
import { ChatComposer } from "./chat-composer"
import { WaitingRow } from "./waiting-row"

const actions = (
  <>
    <Button variant="ghost">Don't pay</Button>
    <Button variant="neutral">Pay</Button>
  </>
)

const meta = {
  title: "Components/Agent/WaitingRow",
  component: WaitingRow,
  args: {
    title: "Pay €24.90?",
    detail: "Greenleaf Market, 11 items",
    media: <IconTile icon={<ShoppingBasket />} />,
    actions,
  },
} satisfies Meta<typeof WaitingRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AboveTheComposer: Story = {
  render: (args) => (
    <div className="max-w-180">
      <WaitingRow {...args} />
      <ChatComposer variant="borderless" onSend={fn()} />
    </div>
  ),
}

export const WhileTheOwnerTypes: Story = {
  args: {
    actions: (
      <>
        <Button variant="ghost">Don't pay</Button>
        <NeedsYouAction>Pay</NeedsYouAction>
      </>
    ),
  },
}

export const OnlySays: Story = {
  args: { title: "Waits for a call from Greenleaf Market", detail: "7:12 left", actions: undefined },
}

export const LongText: Story = {
  args: { title: `${text.long} ${text.unbroken}`, detail: text.unbroken },
  render: (args) => (
    <Narrow width={320}>
      <WaitingRow {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = { args: { dir: "rtl", title: "هل تدفع 24.90 يورو؟" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <WaitingRow {...args} />
    </LookGrid>
  ),
}
