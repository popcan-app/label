import { LookGrid, many, Narrow, sampleProviders, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { PlanTable, type HostingPlan } from "./plan-table"
import { referralHref } from "./portal-format"

const [larchbox] = sampleProviders

const plans: HostingPlan[] = larchbox.plans.map((plan) =>
  Object.assign({}, plan, { href: referralHref("https://popcan.app", larchbox.id, plan.id) }),
)

const meta = {
  title: "Components/Portal/PlanTable",
  component: PlanTable,
  args: { caption: "Larchbox plans", plans },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof PlanTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

export const Empty: Story = { args: { plans: [] } }

export const ManyItems: Story = {
  args: {
    plans: many(30, (index) => ({
      id: String(index),
      name: `Plan ${index + 1}`,
      cpu: `${index + 2} vCPU`,
      memory: `${(index + 2) * 2} GB`,
      disk: `${(index + 2) * 40} GB`,
      region: "Frankfurt",
      price: `€${index + 5}`,
    })),
    maxPlans: 12,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={280}>
      <PlanTable {...args} plans={[{ ...plans[0]!, name: text.unbroken, region: text.long }]} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PlanTable {...args} labels={{ plan: "الخطة", price: "شهرياً", order: "اطلب" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PlanTable {...args} />
    </LookGrid>
  ),
}
