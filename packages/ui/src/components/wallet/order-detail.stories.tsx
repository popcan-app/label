import { LookGrid, many, Narrow, sampleMatrix, sampleOrders, text, type SampleOrder } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowLeft, Box } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ActorTag } from "../vault/actor-tag"
import { OrderDetail, type OrderDetailProps } from "./order-detail"

function orderArgs(order: SampleOrder | undefined): Partial<OrderDetailProps> {
  if (!order) return {}
  return {
    title: order.title,
    subtitle: `${order.storeName} · ${order.number} · delivered by ${order.carrier}`,
    storeName: order.storeName,
    color: order.storeColor,
    steps: order.steps,
    current: order.current,
    eta: order.eta,
    etaHint: order.etaHint,
    items: order.items,
    total: order.total,
    locker: order.locker ? { ...order.locker, modules: sampleMatrix(21, 14) } : undefined,
  }
}

const [groceries, locker, earbuds] = sampleOrders

const meta = {
  title: "Components/Wallet/OrderDetail",
  component: OrderDetail,
  args: {
    title: "Greenleaf online order",
    steps: [],
    current: 0,
    eta: "Today",
    items: [],
    total: "€0.00",
    ...orderArgs(groceries),
    actions: (
      <>
        <Button variant="primary" onClick={fn()}>
          <Box aria-hidden />
          Track in app
        </Button>
        <Button onClick={fn()}>
          <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
          Start a return
        </Button>
      </>
    ),
    source: (
      <>
        <ActorTag actor="agent" label="Built-in agent" size="sm" />
        <span>read this from a Parcelo notification · 14:00</span>
      </>
    ),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof OrderDetail>

export default meta
type Story = StoryObj<typeof meta>

export const OutForDelivery: Story = {}

export const InLocker: Story = { args: { ...orderArgs(locker), onRevealCode: fn() } }

export const LockerCodeShown: Story = {
  args: {
    ...orderArgs(locker),
    locker: {
      number: "14",
      modules: sampleMatrix(21, 14),
      slug: "parcelo-locker-1988",
      code: "4821 07",
      daysLeft: 1,
      days: 3,
    },
  },
}

export const JustOrdered: Story = { args: { ...orderArgs(earbuds), actions: undefined, source: undefined } }

export const Delivered: Story = { args: { current: 4, delivered: true, eta: "Delivered 15:42", etaHint: undefined } }

export const NoItems: Story = { args: { items: [] } }

export const ManyItems: Story = {
  args: {
    items: many(40, (index) => ({ id: String(index), name: `Item ${index + 1}`, qty: "×1", price: "€1.00" })),
  },
}

export const LongText: Story = {
  args: {
    title: text.long,
    subtitle: text.unbroken,
    eta: text.long,
    items: [{ id: "a", name: text.long, qty: "×1", price: "€1.00" }],
    locker: { number: text.unbroken, modules: sampleMatrix(21, 3), slug: text.unbroken, daysLeft: 2, days: 3 },
  },
  render: (args) => (
    <Narrow width={260}>
      <OrderDetail {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <OrderDetail
        {...args}
        title="طلب عبر الإنترنت"
        steps={[
          { id: "a", label: "تم الطلب" },
          { id: "b", label: "تم الشحن" },
          { id: "c", label: "في الطريق" },
        ]}
        current={1}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <OrderDetail {...args} actions={undefined} source={undefined} />
    </LookGrid>
  ),
}
