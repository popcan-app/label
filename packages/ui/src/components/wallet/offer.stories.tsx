import {
  LookGrid,
  Narrow,
  sampleBars,
  sampleMatrix,
  samplePng,
  sampleWalletOffers,
  text,
  type SampleOffer,
  type SampleWalletArt,
} from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { BookOpen, Flame, Gift, Percent, Receipt, Star, Utensils } from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { OfferArt, OfferCard, OfferDialog, type Offer } from "./offer"

const arts: Record<SampleWalletArt, ReactNode> = {
  star: <Star />,
  cup: <Utensils />,
  flame: <Flame />,
  gift: <Gift />,
  receipt: <Receipt />,
  book: <BookOpen />,
  percent: <Percent />,
}

function toOffer(sample: SampleOffer, index: number): Offer {
  const { art, ...rest } = sample
  return {
    ...rest,
    icon: arts[art],
    modules: sample.kind === "code" || sample.kind === "coupon" ? sampleMatrix(21, index + 3) : undefined,
  }
}

const offers = (sampleWalletOffers.greenleaf ?? []).map(toOffer)
const fallback: Offer = {
  id: "x",
  kind: "info",
  state: "info",
  title: "Offer",
  badge: "New",
  text: "Details",
  until: "Today",
  icon: arts.gift,
  tone: "neutral",
  source: "agent",
}
const byKind = (kind: Offer["kind"], state?: Offer["state"]) =>
  offers.find((offer) => offer.kind === kind && (!state || offer.state === state)) ?? fallback

const meta = {
  title: "Components/Wallet/OfferCard",
  component: OfferCard,
  args: { offer: byKind("activate", "todo"), onActivate: fn(), onOpen: fn() },
  decorators: [(Story) => <div className="w-60 max-w-full">{Story()}</div>],
} satisfies Meta<typeof OfferCard>

export default meta
type Story = StoryObj<typeof meta>

export const ToActivate: Story = {}

export const Activating: Story = { args: { offer: { ...byKind("activate", "todo"), state: "activating" } } }

export const Activated: Story = { args: { offer: byKind("activate", "done") } }

export const NotYet: Story = { args: { offer: byKind("activate", "later") } }

export const Code: Story = { args: { offer: byKind("code") } }

export const Coupon: Story = { args: { offer: byKind("coupon") } }

export const Info: Story = { args: { offer: byKind("info") } }

export const WithImage: Story = { args: { offer: { ...byKind("activate", "todo"), image: samplePng } } }

const paint = (digits: string) => `#${digits}`

export const AppPaint: Story = { args: { offer: { ...byKind("info"), paint: paint("0b6e4f") } } }

export const AllOffers: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(13.75rem,100%),1fr))] gap-3">
      {offers.map((offer) => (
        <OfferCard key={offer.id} {...args} offer={offer} />
      ))}
    </div>
  ),
}

export const LongText: Story = {
  args: { offer: { ...byKind("code"), title: text.long, text: text.long, badge: text.unbroken, until: text.unbroken } },
  render: (args) => (
    <Narrow width={200}>
      <OfferCard {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    offer: {
      ...byKind("activate", "todo"),
      title: "نقاط مضاعفة على الألبان",
      text: "الحليب والزبادي والجبن",
      until: "حتى الأحد",
    },
  },
  render: (args) => (
    <div dir="rtl">
      <OfferCard {...args} activateLabel="تفعيل" />
    </div>
  ),
}

export const ArtTones: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: () => (
    <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
      {(["neutral", "primary", "agent", "ok", "warn", "danger"] as const).map((tone) => (
        <OfferArt key={tone} tone={tone} icon={arts.star} badge={tone} className="rounded-2xl" />
      ))}
    </div>
  ),
}

function DialogDemo({ offer }: { offer: Offer }) {
  const [open, setOpen] = useState<Offer | null>(offer)
  return (
    <>
      <Button onClick={() => setOpen(offer)}>Open offer</Button>
      <OfferDialog
        offer={open}
        onClose={() => setOpen(null)}
        onActivate={fn()}
        onRedeem={fn()}
        onOpenInApp={fn()}
        onCopy={fn()}
      />
    </>
  )
}

export const DialogToActivate: Story = { render: () => <DialogDemo offer={byKind("activate", "todo")} /> }

export const DialogCode: Story = { render: () => <DialogDemo offer={byKind("code")} /> }

export const DialogCoupon: Story = { render: () => <DialogDemo offer={byKind("coupon")} /> }

export const DialogInfo: Story = { render: () => <DialogDemo offer={byKind("info")} /> }

export const DialogImage: Story = {
  render: () => <DialogDemo offer={{ ...byKind("code"), image: samplePng }} />,
}

export const DialogBarcodeCoupon: Story = {
  render: () => <DialogDemo offer={{ ...byKind("coupon"), modules: undefined, bars: sampleBars(48, 5) }} />,
}

export const DialogLongText: Story = {
  render: () => (
    <DialogDemo
      offer={{
        ...byKind("code"),
        title: text.long,
        details: text.long,
        code: text.unbroken,
        terms: [text.long, text.unbroken],
        sourceDetail: text.unbroken,
      }}
    />
  ),
}

export const AllLooks: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <LookGrid>
      <OfferCard {...args} />
    </LookGrid>
  ),
}
