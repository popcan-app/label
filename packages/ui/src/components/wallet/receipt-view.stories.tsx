import { LookGrid, many, Narrow, sampleBars, sampleReceipts, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowLeft, Download } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ActorTag } from "../vault/actor-tag"
import { ReceiptView } from "./receipt-view"

const [earbuds, groceries, coffee] = sampleReceipts

const actions = (
  <>
    <Button variant="primary" onClick={fn()}>
      <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
      Start a return
    </Button>
    <Button onClick={fn()}>
      <Download aria-hidden />
      Download PDF
    </Button>
  </>
)

const meta = {
  title: "Components/Wallet/ReceiptView",
  component: ReceiptView,
  args: {
    store: earbuds?.store ?? "Test Shop",
    appName: earbuds?.appName,
    color: earbuds?.color,
    date: earbuds?.date ?? "Nov 28, 2026",
    number: earbuds?.number ?? "TS-5512",
    lines: earbuds?.lines ?? [],
    total: earbuds?.total ?? "€59.00",
    returnWindow: earbuds?.returnWindow,
    warranty: earbuds?.warranty,
    bars: sampleBars(51, 9),
    actions,
    source: (
      <>
        <ActorTag actor="agent" label="Built-in agent" size="sm" />
        <span>saved this from the Test Shop app</span>
      </>
    ),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof ReceiptView>

export default meta
type Story = StoryObj<typeof meta>

export const ReturnSoon: Story = {}

export const Groceries: Story = { args: { ...groceries, warranty: undefined, bars: sampleBars(51, 11) } }

export const NoReturn: Story = {
  args: { ...coffee, returnWindow: undefined, warranty: undefined, actions: undefined, bars: sampleBars(51, 4) },
}

export const NoLines: Story = { args: { lines: [], bars: undefined } }

export const ManyLines: Story = {
  args: { lines: many(120, (index) => ({ id: String(index), name: `Item ${index + 1}`, price: "1.00" })) },
}

export const LongText: Story = {
  args: {
    store: text.long,
    number: text.unbroken,
    lines: [
      { id: "a", name: text.long, price: "12.00" },
      { id: "b", name: text.unbroken, price: "3.50" },
    ],
  },
  render: (args) => (
    <Narrow width={260}>
      <ReceiptView {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ReceiptView {...args} store="متجر الاختبار" lines={[{ id: "a", name: "سماعات لاسلكية", price: "59.00" }]} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ReceiptView {...args} className="md:grid-cols-1" />
    </LookGrid>
  ),
}
