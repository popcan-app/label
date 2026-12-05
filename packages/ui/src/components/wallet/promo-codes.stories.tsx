import { LookGrid, many, Narrow, samplePromoCodes, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { PromoCodesPane, type PromoCodesPaneProps } from "./promo-codes"

function Controlled(args: PromoCodesPaneProps) {
  const [selected, setSelected] = useState(args.selectedCode)
  return (
    <PromoCodesPane
      {...args}
      selectedCode={selected}
      onSelect={(code) => {
        setSelected(code)
        args.onSelect(code)
      }}
    />
  )
}

const meta = {
  title: "Components/Wallet/PromoCodesPane",
  component: PromoCodesPane,
  args: {
    codes: samplePromoCodes,
    selectedCode: "BREAD20",
    onSelect: fn(),
    onCopy: fn(),
    onAdd: fn(),
    onCheckout: fn(),
    onFilterChange: fn(),
  },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-4xl bg-background p-4">{Story()}</div>],
} satisfies Meta<typeof PromoCodesPane>

export default meta
type Story = StoryObj<typeof meta>

export const Active: Story = {}

export const Used: Story = { args: { defaultFilter: "used", selectedCode: "FREESHIP" } }

export const All: Story = { args: { defaultFilter: "all" } }

export const NothingSelected: Story = { args: { selectedCode: undefined } }

export const NoCodes: Story = { args: { codes: [] } }

export const ReadOnly: Story = { args: { onAdd: undefined, onCheckout: undefined } }

export const ManyCodes: Story = {
  args: {
    codes: many(30, (index) => ({
      code: `CODE-${index + 1}`,
      what: `Offer ${index + 1}`,
      appName: "Greenleaf Market",
      color: "green" as const,
      until: "Dec 31",
      daysLeft: 20,
      state: "active" as const,
      source: "agent" as const,
    })),
    selectedCode: "CODE-4",
  },
}

export const LongText: Story = {
  args: {
    codes: [
      {
        code: text.unbroken,
        what: text.long,
        appName: text.long,
        color: "indigo",
        until: text.unbroken,
        state: "expiring",
        source: "mcp",
        found: text.long,
      },
    ],
    selectedCode: text.unbroken,
  },
  render: (args) => (
    <Narrow width={260}>
      <Controlled {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Controlled
        {...args}
        title="رموز الخصم"
        codes={[
          {
            code: "BREAD20",
            what: "خصم 20٪ على الخبز",
            appName: "سوق الورقة الخضراء",
            color: "green",
            until: "الأحد",
            state: "active",
            source: "agent",
          },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <LookGrid>
      <Controlled {...args} codes={samplePromoCodes.slice(0, 2)} />
    </LookGrid>
  ),
}
