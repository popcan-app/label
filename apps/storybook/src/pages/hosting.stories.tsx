import { sampleProviders } from "@popcan/storybook-kit"
import {
  AppIcon,
  Callout,
  IntegrationOffNotice,
  PlanTable,
  ProviderCard,
  SegmentedControl,
  SegmentedControlItem,
  referralHref,
  type HostingPlan,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Info } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Sort = "popular" | "price"

const REFERRAL_BASE = "https://popcan.app"

const LOGOS: Record<string, ReactNode> = {
  larchbox: <AppIcon name="Larchbox" color="teal" />,
  pebble: <AppIcon name="Pebble Compute" color="amber" />,
  kettle: <AppIcon name="Kettle Hosting" color="emerald" />,
}

function plansOf(providerId: string, plans: readonly Omit<HostingPlan, "href">[]): HostingPlan[] {
  return plans.map((plan) => Object.assign({}, plan, { href: referralHref(REFERRAL_BASE, providerId, plan.id) }))
}

function cheapest(plans: readonly { price: string }[]): number {
  return Math.min(...plans.map((p) => Number(p.price.replace(/[^\d.]/g, "")) || Number.POSITIVE_INFINITY))
}

const infoIcon = <Info />

function HostingPage({ linkOn = true }: { linkOn?: boolean }) {
  const [sort, setSort] = useState<Sort>("popular")
  const providers = useMemo(
    () =>
      sort === "price" ? sampleProviders.toSorted((a, b) => cheapest(a.plans) - cheapest(b.plans)) : sampleProviders,
    [sort],
  )
  const plans = sampleProviders.reduce((n, p) => n + p.plans.length, 0)
  const tabs = useMemo(
    () => (
      <SegmentedControl
        aria-label="Sort providers"
        value={sort}
        onValueChange={(v) => setSort(v === "price" ? "price" : "popular")}
      >
        <SegmentedControlItem value="popular">Popular</SegmentedControlItem>
        <SegmentedControlItem value="price">Lowest price</SegmentedControlItem>
      </SegmentedControl>
    ),
    [sort],
  )
  return (
    <PageShell
      section="hosting"
      title="Hosting"
      subtitle="Servers to run Popcan on, with offers from popcan.app"
      tabs={tabs}
      status={
        linkOn
          ? `${sampleProviders.length} providers · ${plans} plans · offers via popcan.app`
          : "popcan.app link off · offers hidden"
      }
    >
      <div className="grid max-w-220 min-w-0 content-start gap-4 px-5.5 pt-4 pb-8">
        {linkOn ? (
          <Callout tone="info" icon={infoIcon} title="What a server needs">
            Any Linux machine with Docker and KVM. 4 CPU cores and 8 GB of memory run two devices; add 4 GB for each
            more. Links go through popcan.app/r/ so the provider can thank the project; nothing about you is sent.
          </Callout>
        ) : (
          <IntegrationOffNotice
            title="Offers need the popcan.app link"
            description="The link is off, so prices, promos and referral links are not loaded. Turn it on in Settings, or pick any server yourself."
            actionLabel="Open Settings"
            onOpenSettings={fn()}
          />
        )}
        {providers.map((p) => (
          <ProviderCard
            key={p.id}
            name={p.name}
            logo={LOGOS[p.id]}
            description={p.description}
            regions={p.regions}
            badge={"badge" in p ? p.badge : undefined}
            promo={"promo" in p ? p.promo : undefined}
            href={referralHref(REFERRAL_BASE, p.id)}
            linkLabel="Visit"
            linkHint="via popcan.app"
            disabled={!linkOn}
            disabledReason="Offers are hidden while the popcan.app link is off."
          >
            <PlanTable caption={`${p.name} plans`} plans={plansOf(p.id, p.plans)} disabled={!linkOn} />
          </ProviderCard>
        ))}
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Hosting",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <HostingPage /> }

export const IntegrationOff: Story = { render: () => <HostingPage linkOn={false} /> }
