import { longShopNames, LookGrid, Narrow, samplePurchases } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { PurchaseRow, type PurchaseRowData } from "./purchase-row"

const base: PurchaseRowData = { ...samplePurchases[0], title: "Greenleaf Harbour", amount: "€18.05" }

const meta = {
  title: "Components/Wallet/PurchaseRow",
  component: PurchaseRow,
  args: { purchase: base, onOpen: fn() },
  decorators: [(Story) => <div className="w-120 max-w-full px-2">{Story()}</div>],
} satisfies Meta<typeof PurchaseRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = { args: { selected: true } }

export const NothingToOpen: Story = { args: { onOpen: undefined } }

export const OnlyNameAndSum: Story = { args: { purchase: { title: "Greenleaf Station", amount: "€6.20" } } }

export const LongName: Story = {
  render: (args) => (
    <Narrow width={320}>
      <PurchaseRow {...args} purchase={{ ...base, title: longShopNames.german, note: longShopNames.lithuanian }} />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PurchaseRow {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
