import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, ShoppingCart } from "lucide-react"
import { fn } from "storybook/test"
import { diffLines } from "../data-display/diff"
import { DiffView } from "../data-display/diff-view"
import { Empty } from "../empty"
import { ObservationList, type Observation } from "./observation-list"

const priceDiff = (
  <DiffView
    label="Price change"
    lines={diffLines("Milk 1 L  €1.19\nBread  €2.10", "Milk 1 L  €0.99\nBread  €2.10").lines}
    maxHeight="sm"
  />
)
const cartIcon = <ShoppingCart />
const bellIcon = <Bell />

const items: Observation[] = [
  {
    id: "1",
    title: "Milk is cheaper at Greenleaf",
    detail: "1 L milk dropped from €1.19 to €0.99 with the dairy promo.",
    source: "Greenleaf · Offers",
    time: "14:10",
    tone: "ok",
    icon: cartIcon,
    diff: priceDiff,
  },
  {
    id: "2",
    title: "New notification",
    detail: "Parcelo: your parcel arrives today",
    source: "Notifications",
    time: "14:02",
    icon: bellIcon,
  },
  { id: "3", title: "Sign-in screen appeared", detail: "Parcelo asked for a password.", tone: "warn", time: "13:58" },
]

const meta = {
  title: "Components/Agent/ObservationList",
  component: ObservationList,
  args: { items, onLoadMore: fn() },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof ObservationList>

export default meta
type Story = StoryObj<typeof meta>

const empty = <Empty title="Nothing observed yet" />

export const Default: Story = {}

export const DiffOpen: Story = { args: { items: [{ ...items[0]!, defaultOpen: true }, ...items.slice(1)] } }

export const ManyAndPaged: Story = {
  args: {
    maxItems: 20,
    hasMore: true,
    items: many(80, (index): Observation => ({ id: `o${index}`, title: `Screen changed ${index + 1}`, time: "14:00" })),
  },
}

export const LoadingMore: Story = { args: { hasMore: true, loadingMore: true } }

export const NoItems: Story = { args: { items: [], empty, onLoadMore: undefined } }

export const HostileText: Story = {
  args: {
    items: [
      { id: "h", title: "<img src=x onerror=alert(1)>", detail: "<script>alert(1)</script>\u202eevil", tone: "danger" },
    ],
  },
}

export const LongText: Story = {
  args: { items: [{ id: "l", title: text.unbroken, detail: text.long, source: text.unbroken, diff: priceDiff }] },
  render: (args) => (
    <Narrow width={240}>
      <ObservationList {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    items: [{ id: "r", title: "انخفض سعر الحليب", detail: "من 1.19 إلى 0.99", diff: priceDiff }],
    showChangesLabel: "عرض التغييرات",
  },
  render: (args) => (
    <div dir="rtl">
      <ObservationList {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ObservationList {...args} />
    </LookGrid>
  ),
}
