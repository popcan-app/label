import {
  LookGrid,
  many,
  Narrow,
  sampleBars,
  sampleMatrix,
  samplePng,
  sampleWalletCards,
  text,
} from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { LoyaltyCardFace, LoyaltyCardStack, type LoyaltyCardStackProps } from "./loyalty-card"

function Controlled(args: LoyaltyCardStackProps) {
  const [selected, setSelected] = useState(args.selectedId)
  return (
    <LoyaltyCardStack
      {...args}
      selectedId={selected}
      onSelect={(id) => {
        setSelected(id)
        args.onSelect(id)
      }}
    />
  )
}

const meta = {
  title: "Components/Wallet/LoyaltyCardStack",
  component: LoyaltyCardStack,
  args: { cards: sampleWalletCards, selectedId: "greenleaf", onSelect: fn(), label: "Cards" },
  decorators: [(Story) => <div className="w-72 max-w-full">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof LoyaltyCardStack>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LastSelected: Story = { args: { selectedId: "parcelo" } }

export const NoneSelected: Story = { args: { selectedId: undefined } }

export const OneCard: Story = { args: { cards: sampleWalletCards.slice(0, 1) } }

export const NoCards: Story = { args: { cards: [], emptyText: "No cards yet" } }

export const ManyCards: Story = {
  args: {
    cards: many(14, (index) => ({
      id: `card-${index}`,
      name: `Example store ${index + 1}`,
      kind: "Points",
      balance: String(index * 120),
      unit: "pts",
      color: index % 2 === 0 ? ("green" as const) : ("violet" as const),
    })),
    selectedId: "card-3",
  },
}

export const LongText: Story = {
  args: {
    cards: [
      { id: "long", name: text.long, kind: text.long, balance: "1,234,567,890", unit: text.unbroken, color: "indigo" },
      { id: "id", name: text.unbroken, kind: "Points", balance: "3", color: "amber" },
    ],
    selectedId: "long",
  },
  render: (args) => (
    <Narrow width={220}>
      <Controlled {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Controlled
        {...args}
        dir="rtl"
        label="البطاقات"
        cards={[
          { id: "a", name: "سوق الورقة الخضراء", kind: "نقاط", balance: "18,450", color: "green" },
          { id: "b", name: "بن وشركاه", kind: "طوابع", balance: "7", stamps: { have: 7, of: 10 }, color: "brown" },
        ]}
        selectedId="a"
      />
    </div>
  ),
}

export const Face: Story = {
  render: () => (
    <LoyaltyCardFace
      card={sampleWalletCards[0] ?? { id: "x", name: "X", kind: "Points", balance: "0" }}
      bars={sampleBars(61, 3)}
    />
  ),
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
}

export const QrFaceWithLogo: Story = {
  render: () => {
    const card = sampleWalletCards[0] ?? { id: "x", name: "X", kind: "Points", balance: "0" }
    return (
      <LoyaltyCardFace
        card={{ ...card, logo: <img src={samplePng} alt="" className="size-full object-cover" /> }}
        modules={sampleMatrix(25, 4)}
      />
    )
  },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
}

export const StampFace: Story = {
  render: () => (
    <LoyaltyCardFace
      card={sampleWalletCards[1] ?? { id: "x", name: "X", kind: "Stamps", balance: "0" }}
      bars={sampleBars(61, 5)}
    />
  ),
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Controlled {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
