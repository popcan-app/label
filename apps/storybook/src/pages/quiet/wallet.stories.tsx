import {
  Button,
  ChipGroup,
  CouponTile,
  LoyaltyCardFace,
  OfferTile,
  PurchaseRow,
  SectionHeading,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@popcan/ui"
import {
  sampleBars,
  sampleCoupons,
  samplePng,
  samplePurchases,
  sampleShopCategories,
  sampleShopOffers,
} from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo } from "react"
import { fn } from "storybook/test"
import { QuietContent, QuietPage } from "./content"

const card = {
  id: "greenleaf",
  name: "Greenleaf",
  kind: "Loyalty card",
  tier: "Gold",
  balance: "1,240",
  unit: "points, €12.40",
  color: "green" as const,
  number: "2 900001 234566",
}

const types = [
  { id: "product", label: "Products", count: 381 },
  { id: "coupon", label: "Coupons", count: 4 },
  { id: "challenge", label: "Earn points", count: 5 },
]

const chips = [
  { value: "", label: "All", count: 381 },
  ...sampleShopCategories.map((c) => ({ value: c.id, label: c.name, count: c.count })),
]

const allPurchases = <Button size="sm">All 53</Button>
const turnOn = (
  <Button size="sm" variant="agent">
    Turn on all 2
  </Button>
)

function Shop({ empty = false }: { empty?: boolean }) {
  const bars = useMemo(() => sampleBars(61, 3), [])
  return (
    <div className="grid min-w-0 gap-8">
      <div className="grid min-w-0 items-start gap-7 lg:grid-cols-[22.5rem_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-3.5">
          <LoyaltyCardFace card={card} bars={bars} className="aspect-auto max-w-none" />
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button variant="neutral">Show at till</Button>
            <Button>Check now</Button>
            <span className="text-xs text-muted-foreground">Updated today, 07:10</span>
          </div>
        </div>
        <section className="grid min-w-0 content-start gap-2" aria-label="Last purchases">
          <SectionHeading title="Last purchases" as="h2" variant="title" action={empty ? undefined : allPurchases} />
          {empty ? (
            <p className="px-1 text-sm text-muted-foreground">No purchases yet</p>
          ) : (
            <ul className="min-w-0 divide-y divide-border border-y border-border px-2">
              {samplePurchases.map(({ id, ...p }) => (
                <li key={id} className="min-w-0">
                  <PurchaseRow purchase={p} onOpen={fn()} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {empty ? (
        <section className="grid min-w-0 gap-2" aria-label="Offers">
          <SectionHeading title="Offers" as="h2" variant="title" />
          <p className="px-1 text-sm text-muted-foreground">No offers right now</p>
        </section>
      ) : (
        <>
          <section className="grid min-w-0 gap-3" aria-label="Ready for you">
            <SectionHeading title="Ready for you" as="h2" variant="title" action={turnOn} />
            <ul className="grid min-w-0 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {sampleCoupons.map((c) => (
                <li key={c.id} className="min-w-0">
                  <CouponTile coupon={{ ...c, image: samplePng }} onOpen={fn()} onTurnOn={fn()} />
                </li>
              ))}
            </ul>
          </section>
          <section className="grid min-w-0 gap-3" aria-label="Offers">
            <SectionHeading title="Offers" as="h2" variant="title" />
            <Tabs defaultValue="product">
              <TabsList aria-label="Kinds of offers">
                {types.map((t) => (
                  <TabsTrigger key={t.id} value={t.id}>
                    {t.label} {t.count}
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent value="product" className="grid gap-3">
                <ChipGroup label="Category" items={chips} />
                <ul className="grid min-w-0 grid-cols-2 gap-3.5 lg:grid-cols-4">
                  {sampleShopOffers.map((o, i) => (
                    <li key={o.id} className="min-w-0">
                      <OfferTile offer={{ ...o, image: i === 3 ? undefined : samplePng }} onClick={fn()} />
                    </li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="coupon" />
              <TabsContent value="challenge" />
            </Tabs>
          </section>
        </>
      )}
    </div>
  )
}

const meta = {
  title: "Pages/Wallet",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default = {
  render: () => (
    <QuietPage page="wallet">
      <QuietContent title="Greenleaf">
        <Shop />
      </QuietContent>
    </QuietPage>
  ),
} satisfies Story

export const NewCard = {
  render: () => (
    <QuietPage page="wallet">
      <QuietContent title="Greenleaf">
        <Shop empty />
      </QuietContent>
    </QuietPage>
  ),
} satisfies Story
