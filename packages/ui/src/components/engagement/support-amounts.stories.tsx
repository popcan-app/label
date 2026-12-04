import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { formatMinor, parseAmount } from "./engagement-format"
import { SupportAmounts, type SupportSelection } from "./support-amounts"

const meta = {
  title: "Components/Engagement/SupportAmounts",
  component: SupportAmounts,
  args: {
    amounts: [300, 500, 1000, 2500],
    defaultValue: { kind: "preset", amount: 500 },
    label: "Amount",
    customLabel: "Other amount",
    customPlaceholder: "Any amount",
    periodText: "a month",
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof SupportAmounts>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OneTime: Story = { args: { amounts: [500, 1500, 3000, 10_000], periodText: "once" } }

export const CustomValid: Story = { args: { defaultValue: { kind: "custom", text: "12.50" } } }

export const CustomInvalid: Story = { args: { defaultValue: { kind: "custom", text: "12.5.0" } } }

export const CustomTooLarge: Story = { args: { defaultValue: { kind: "custom", text: "5000" } } }

export const CustomTooSmall: Story = { args: { defaultValue: { kind: "custom", text: "0.50" } } }

export const Disabled: Story = { args: { disabled: true } }

export const NoPresets: Story = { args: { amounts: [] } }

export const ManyPresets: Story = {
  args: { amounts: [100, 200, 300, 500, 800, 1300, 2100, 3400, 5500, 8900] },
}

export const DollarsAfterNumber: Story = {
  args: {
    currencySymbol: "$",
    format: (minor: number) => formatMinor(minor, { symbol: "$", symbolPosition: "end" }),
  },
}

function ControlledDemo() {
  const [value, setValue] = useState<SupportSelection>({ kind: "preset", amount: 500 })
  const parsed = value.kind === "custom" ? parseAmount(value.text) : { ok: true as const, amount: value.amount }
  return (
    <div className="grid gap-3">
      <SupportAmounts
        amounts={[300, 500, 1000, 2500]}
        value={value}
        onValueChange={setValue}
        label="Amount"
        customLabel="Other amount"
        periodText="a month"
      />
      <p className="text-sm text-muted-foreground tabular-nums">
        {parsed.ok ? `Support with ${formatMinor(parsed.amount)} a month` : "Choose an amount"}
      </p>
    </div>
  )
}

export const Controlled: Story = { render: () => <ControlledDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <SupportAmounts
        {...args}
        amounts={[99_999, 100_000]}
        label={text.long}
        customLabel={text.long}
        periodText={text.unbroken}
        defaultValue={{ kind: "custom", text: "9999999999999999" }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SupportAmounts {...args} label="المبلغ" customLabel="مبلغ آخر" periodText="شهريًا" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SupportAmounts {...args} />
    </LookGrid>
  ),
}
