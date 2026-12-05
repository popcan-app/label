import { LookGrid, Narrow, sampleGiftCards, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Globe, RefreshCw } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ActorTag } from "../vault/actor-tag"
import { GiftCardView } from "./gift-card-view"

const [books, voucher] = sampleGiftCards

const meta = {
  title: "Components/Wallet/GiftCardView",
  component: GiftCardView,
  args: {
    name: books?.name ?? "Bookly gift card",
    number: books?.number,
    color: books?.color,
    balance: "€18.50",
    total: "€25.00",
    left: books?.left ?? 18.5,
    of: books?.of ?? 25,
    validUntil: books?.until ?? "Jun 30, 2027",
    pinSlug: books?.slug,
    actions: (
      <>
        <Button onClick={fn()}>
          <RefreshCw aria-hidden />
          Check balance
        </Button>
        <Button onClick={fn()}>
          <Globe aria-hidden />
          Use online
        </Button>
      </>
    ),
    source: (
      <>
        <ActorTag actor="mcp" label="Claude via MCP" size="sm" />
        <span>added this from an email</span>
      </>
    ),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof GiftCardView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FullNoPin: Story = {
  args: {
    name: voucher?.name ?? "Greenleaf voucher",
    number: voucher?.number,
    color: voucher?.color,
    balance: "€10.00",
    total: "€10.00",
    left: 10,
    of: 10,
    validUntil: voucher?.until ?? "Dec 31",
    pinSlug: undefined,
  },
}

export const Spent: Story = { args: { balance: "€0.00", left: 0, actions: undefined, source: undefined } }

export const LongText: Story = {
  args: { name: text.long, number: text.unbroken, validUntil: text.long, pinSlug: text.unbroken },
  render: (args) => (
    <Narrow width={260}>
      <GiftCardView {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <GiftCardView {...args} name="بطاقة هدية بوكلي" validUntil="30 يونيو 2027" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <GiftCardView {...args} tone="brand" color={undefined} />
    </LookGrid>
  ),
}
