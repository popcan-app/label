import { longShopNames, LookGrid, Narrow, sampleReceiptLines } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ReceiptSheet } from "./receipt-sheet"

const meta = {
  title: "Components/Wallet/ReceiptSheet",
  component: ReceiptSheet,
  args: {
    title: "Greenleaf Harbour",
    date: "Wednesday, Dec 30, 18:42",
    lines: sampleReceiptLines,
    total: "€18.05",
    saved: "€8.40",
    extra: [{ id: "points", label: "Points earned", value: "18" }],
  },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof ReceiptSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NothingSaved: Story = { args: { saved: undefined, extra: undefined } }

export const Loading: Story = { args: { lines: [], busy: true } }

export const LongNames: Story = {
  args: {
    title: longShopNames.lithuanian,
    lines: [{ id: "1", title: longShopNames.german, note: longShopNames.lithuanian, amount: "€1,234.56" }],
  },
  render: (args) => (
    <Narrow width={300}>
      <ReceiptSheet {...args} />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ReceiptSheet {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
