import { LookGrid, many, Narrow, sampleProviders, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AppIcon } from "../launcher/app-icon"
import { PlanTable, type HostingPlan } from "./plan-table"
import { referralHref } from "./portal-format"
import { ProviderCard } from "./provider-card"

const [larchbox, pebble] = sampleProviders

const plans: HostingPlan[] = larchbox.plans.map((plan) =>
  Object.assign({}, plan, { href: referralHref("https://popcan.app", larchbox.id, plan.id) }),
)

const meta = {
  title: "Components/Portal/ProviderCard",
  component: ProviderCard,
  args: {
    name: larchbox.name,
    description: larchbox.description,
    regions: larchbox.regions,
    badge: larchbox.badge,
    promo: larchbox.promo,
    logo: <AppIcon name={larchbox.name} color="teal" />,
    href: referralHref("https://popcan.app", larchbox.id),
    linkLabel: "Visit via popcan.app",
    children: <PlanTable caption="Larchbox plans" plans={plans} />,
  },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ProviderCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoPromo: Story = {
  args: {
    name: pebble.name,
    description: pebble.description,
    regions: pebble.regions,
    promo: undefined,
    badge: undefined,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    disabledReason: "The popcan.app link is off, so offers and referral links are hidden.",
    children: <PlanTable caption="Larchbox plans" plans={plans} disabled />,
  },
}

export const ManyRegions: Story = { args: { regions: many(20, (index) => `Region ${index + 1}`) } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <ProviderCard {...args} name={text.unbroken} description={text.long} regions={[text.unbroken]} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ProviderCard {...args} name="لارتش بوكس" description="خوادم بأقراص سريعة" linkLabel="زيارة" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ProviderCard {...args}>{null}</ProviderCard>
    </LookGrid>
  ),
}
