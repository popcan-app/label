import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { UsageMeter } from "./usage-meter"

const meta = {
  title: "Components/Settings/UsageMeter",
  component: UsageMeter,
  args: { label: "Budget · this month", spent: 14.82, budget: 25 },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof UsageMeter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NearLimit: Story = {
  args: { label: "Budget · today", spent: 1.72, budget: 2, note: "AI tasks pause at the limit" },
}

export const OverLimit: Story = { args: { label: "Budget · today", spent: 2.31, budget: 2 } }

export const NoBudget: Story = { args: { budget: null } }

export const Zero: Story = { args: { spent: 0 } }

export const OtherCurrency: Story = { args: { money: { currency: "EUR", locale: "de-DE" } } }

export const ProviderWindow: Story = {
  args: {
    label: "Anthropic · 5-hour window",
    spent: 62,
    budget: 100,
    tone: "primary",
    text: { of: () => "Resets in 2 h 10 min" },
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <UsageMeter {...args} label={text.long} note={text.unbroken} spent={123456789.5} budget={999999999} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <UsageMeter {...args} label="الميزانية الشهرية" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid gap-4">
        <UsageMeter {...args} />
        <UsageMeter {...args} spent={21} />
        <UsageMeter {...args} spent={26} />
      </div>
    </LookGrid>
  ),
}
