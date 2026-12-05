import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { UserRound } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { CardView, type CardField } from "./card-view"

const now = Date.UTC(2026, 11, 4, 12, 0)

const billing = (
  <Tag>
    <UserRound aria-hidden />
    Alex at home
  </Tag>
)

const meta = {
  title: "Components/Vault/CardView",
  component: CardView,
  args: {
    name: "Everyday debit",
    brand: "Debit",
    number: "0000 1111 2222 4242",
    holder: "ALEX EXAMPLE",
    expiry: "08/29",
    cvc: "123",
    billing,
    now,
    onCopy: fn(),
    onRevealedChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof CardView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Revealed: Story = { args: { defaultRevealed: true } }

export const Expired: Story = { args: { expiry: "03/25" } }

export const Copied: Story = { args: { copiedField: "number" } }

export const Minimal: Story = { args: { holder: undefined, expiry: undefined, cvc: undefined, billing: undefined } }

export const Tones: Story = {
  render: (args) => (
    <div className="grid gap-4">
      <CardView {...args} tone="brand" brand="Credit" name="Travel card" number="0000 3333 4444 1881" />
      <CardView {...args} tone="agent" brand="Prepaid" name="Agent spending" number="0000 5555 6666 0007" />
      <CardView {...args} tone="stage" brand="Virtual" name="One-off" number="0000 7777 8888 9999" />
    </div>
  ),
}

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow width={240}>
      <CardView {...args} name={text.long} brand={text.unbroken} holder={text.unbroken} />
    </Narrow>
  ),
}

export const EmptyNumber: Story = { args: { number: "" } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CardView
        {...args}
        name="بطاقة يومية"
        brand="خصم"
        labels={{ number: "الرقم", expires: "تنتهي", holder: "الحامل", cvc: "رمز التحقق", billing: "الفوترة" }}
      />
    </div>
  ),
}

function CardDemo() {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState<CardField | null>(null)
  return (
    <CardView
      name="Everyday debit"
      brand="Debit"
      number="0000 1111 2222 4242"
      holder="ALEX EXAMPLE"
      expiry="08/29"
      cvc="123"
      now={now}
      revealed={revealed}
      onRevealedChange={setRevealed}
      copiedField={copied}
      onCopy={(_, field) => setCopied(field)}
    />
  )
}

export const Interactive: Story = { render: () => <CardDemo /> }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CardView {...args} />
    </LookGrid>
  ),
}
