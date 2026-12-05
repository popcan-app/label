import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ActorTag } from "../vault/actor-tag"
import { SubscriptionView } from "./subscription-view"

const meta = {
  title: "Components/Wallet/SubscriptionView",
  component: SubscriptionView,
  args: {
    name: "StreamBox Standard",
    appName: "StreamBox",
    color: "red",
    usage: "Used 3 days ago",
    price: "€9.99",
    period: "month",
    nextCharge: "Fri 12 Dec",
    daysLeft: 8,
    yearTotal: "€109.89",
    yearHint: "11 charges",
    charges: [
      { id: "c1", what: "Charged", date: "Nov 12", amount: "€9.99" },
      { id: "c2", what: "Charged", date: "Oct 12", amount: "€9.99" },
      { id: "c3", what: "Charged", date: "Sep 12", amount: "€9.99" },
    ],
    actions: (
      <>
        <Button onClick={fn()}>
          <Smartphone aria-hidden />
          Manage in app
        </Button>
        <Button variant="danger-ghost" onClick={fn()}>
          Cancel subscription
        </Button>
      </>
    ),
    source: (
      <>
        <ActorTag actor="agent" label="Built-in agent" size="sm" />
        <span>reads charges from Bankly and the store's billing page</span>
      </>
    ),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof SubscriptionView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TrialEnding: Story = {
  args: {
    name: "CloudNotes Pro",
    appName: "CloudNotes",
    color: "sky",
    usage: "Used yesterday",
    price: "€4.99",
    nextCharge: "Sat 6 Dec",
    daysLeft: 2,
    yearTotal: "€0.00",
    yearHint: "nothing yet",
    trial: { endsOn: "Sat 6 Dec", priceAfter: "€4.99 a month" },
    onCancelTrial: fn(),
    onKeepTrial: fn(),
    charges: [{ id: "t", what: "Trial started", date: "Nov 22", amount: "€0.00" }],
  },
}

export const Unused: Story = {
  args: {
    name: "Newsly Digital",
    appName: "Newsly",
    color: "charcoal",
    usage: "Not opened for 41 days",
    idle: { days: 41, spent: "€8.40" },
  },
}

export const Yearly: Story = {
  args: { period: "year", price: "€29.99", nextCharge: "Mar 3, 2027", daysLeft: 89, yearTotal: "€29.99" },
}

export const NoCharges: Story = { args: { charges: [], actions: undefined, source: undefined } }

export const ManyCharges: Story = {
  args: {
    charges: many(36, (index) => ({ id: String(index), what: "Charged", date: `Month ${index + 1}`, amount: "€9.99" })),
  },
}

export const LongText: Story = {
  args: { name: text.long, usage: text.unbroken, nextCharge: text.unbroken, price: "€1,234,567.89" },
  render: (args) => (
    <Narrow width={260}>
      <SubscriptionView {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SubscriptionView {...args} name="ستريم بوكس" usage="استُخدم قبل 3 أيام" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SubscriptionView {...args} actions={undefined} source={undefined} />
    </LookGrid>
  ),
}
