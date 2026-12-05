import {
  sampleBars,
  sampleGiftCards,
  sampleMatrix,
  sampleOrders,
  samplePasses,
  samplePromoCodes,
  sampleReceipts,
  sampleSubscriptions,
  sampleTickets,
  sampleWalletCards,
  sampleWalletHistory,
  sampleWalletOffers,
  type SampleCardHistoryRow,
  type SampleOffer,
  type SamplePassKind,
  type SampleTicketArt,
  type SampleWalletArt,
  type SampleWalletCard,
} from "@popcan/storybook-kit"
import {
  ActorTag,
  AppIcon,
  Button,
  Chip,
  DataTable,
  Empty,
  GiftCardView,
  IconButton,
  KpiTile,
  LoyaltyCardFace,
  LoyaltyCardStack,
  Meter,
  NeedsYouCard,
  OfferCard,
  OfferDialog,
  OrderDetail,
  PassView,
  Pill,
  PromoCodesPane,
  ReceiptView,
  SectionHeading,
  SourceList,
  SourceListGroup,
  SourceListItem,
  SubscriptionView,
  Tag,
  TicketView,
  WidgetCard,
  WidgetChart,
  cn,
  type ActorKind,
  type DataTableColumn,
  type NeedsYouTone,
  type Offer,
  type OfferKind,
  type SourceListItemProps,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Box,
  CalendarPlus,
  Car,
  Clock,
  CreditCard,
  Download,
  Eye,
  Film,
  Flame,
  Gift,
  Globe,
  Heart,
  IdCard,
  Percent,
  Plane,
  Plus,
  Receipt,
  RefreshCw,
  Repeat,
  Smartphone,
  Star,
  Ticket,
  TrainFront,
  Utensils,
  type LucideIcon,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Kind = "cards" | "orders" | "tickets" | "subs" | "receipts" | "gifts" | "passes" | "codes"
type ItemKind = Exclude<Kind, "cards">

const offerArts: Record<SampleWalletArt, ReactNode> = {
  star: <Star />,
  cup: <Utensils />,
  flame: <Flame />,
  gift: <Gift />,
  receipt: <Receipt />,
  book: <BookOpen />,
  percent: <Percent />,
}

const ticketIcons: Record<SampleTicketArt, LucideIcon> = {
  utensils: Utensils,
  train: TrainFront,
  film: Film,
  plane: Plane,
}

const ticketArts: Record<SampleTicketArt, ReactNode> = {
  utensils: <Utensils />,
  train: <TrainFront />,
  film: <Film />,
  plane: <Plane />,
}

const passLogos: Record<SamplePassKind, ReactNode> = { parking: <Car />, gym: <Heart />, transit: <TrainFront /> }

const kinds: readonly { id: Kind; label: string; countLabel: string; icon: ReactNode; count: number }[] = [
  { id: "cards", label: "Cards", countLabel: "4 cards", icon: <CreditCard />, count: sampleWalletCards.length },
  { id: "orders", label: "Orders", countLabel: "3 orders", icon: <Box />, count: sampleOrders.length },
  { id: "tickets", label: "Tickets", countLabel: "4 tickets", icon: <Ticket />, count: sampleTickets.length },
  {
    id: "subs",
    label: "Subscriptions",
    countLabel: "4 subscriptions",
    icon: <Repeat />,
    count: sampleSubscriptions.length,
  },
  { id: "receipts", label: "Receipts", countLabel: "3 receipts", icon: <Receipt />, count: sampleReceipts.length },
  { id: "gifts", label: "Gift cards", countLabel: "2 gift cards", icon: <Gift />, count: sampleGiftCards.length },
  { id: "passes", label: "Passes", countLabel: "3 passes", icon: <IdCard />, count: samplePasses.length },
  { id: "codes", label: "Promo codes", countLabel: "5 promo codes", icon: <Percent />, count: samplePromoCodes.length },
]

interface Need {
  kind: Kind
  id: string
  icon: ReactNode
  big: string
  text: string
  action: string
  tone: NeedsYouTone
}

const needs: readonly Need[] = [
  { kind: "passes", id: "p3", icon: <Car />, big: "42 min", text: "Parking, zone B", action: "Extend", tone: "warn" },
  {
    kind: "tickets",
    id: "tk1",
    icon: <Utensils />,
    big: "19:00",
    text: "Café Example, table for 2",
    action: "Show booking",
    tone: "primary",
  },
  {
    kind: "orders",
    id: "or2",
    icon: <Box />,
    big: "2 days",
    text: "Parcel in locker 14",
    action: "Show code",
    tone: "warn",
  },
  {
    kind: "subs",
    id: "s1",
    icon: <Repeat />,
    big: "Sat",
    text: "CloudNotes trial ends",
    action: "Cancel trial",
    tone: "danger",
  },
  {
    kind: "receipts",
    id: "rc1",
    icon: <Receipt />,
    big: "8 days",
    text: "Return the earbuds",
    action: "Start return",
    tone: "ok",
  },
]

const eur = (n: number) => `€${n.toFixed(2)}`
const monthly = sampleSubscriptions.reduce((sum, s) => sum + (s.period === "year" ? s.price / 12 : s.price), 0)

function Pane({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid min-w-0 content-start gap-4 p-5", className)}>{children}</div>
}

function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return <SectionHeading title={title} action={children} as="h2" variant="title" className="px-0" />
}

function Source({ actor, by, text }: { actor: ActorKind; by: string; text: string }) {
  return (
    <>
      <ActorTag actor={actor} label={by} size="sm" />
      <span className="min-w-0">{text}</span>
    </>
  )
}

function NeedsLane({ onOpen }: { onOpen: (kind: Kind, id: string) => void }) {
  return (
    <section
      aria-labelledby="wallet-needs"
      className="grid min-w-0 gap-2 border-b border-border bg-background px-3.5 pt-3 pb-3.5"
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 id="wallet-needs" className="text-sm font-semibold">
          Needs action
        </h2>
        <Tag tone="agent" className="tabular-nums">
          5
        </Tag>
        <span className="ms-auto min-w-0 truncate text-label text-muted-foreground">Sorted by what runs out first</span>
      </div>
      <ul className="grid min-w-0 auto-cols-[minmax(10.5rem,1fr)] grid-flow-col gap-2.5 overflow-x-auto px-0.5 pt-0.5 pb-1 [scrollbar-width:none]">
        {needs.map((n) => (
          <li key={n.id} className="grid min-w-0">
            <NeedsYouCard
              tone={n.tone}
              icon={n.icon}
              value={n.big}
              title={n.text}
              action={n.action}
              onClick={() => onOpen(n.kind, n.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

const addCardButton = (
  <IconButton label="Add a card" size="sm" onClick={fn()}>
    <Plus aria-hidden />
  </IconButton>
)

const giftIcon = <Gift />

function CardStack({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="grid min-w-0 gap-3">
      <SectionHead title="Cards">{addCardButton}</SectionHead>
      <LoyaltyCardStack cards={sampleWalletCards} selectedId={selected} onSelect={onSelect} label="Cards" />
      <KpiTile label="All cards" value="≈ €203" hint="in points, cashback and credit" tone="neutral" className="mt-1" />
    </div>
  )
}

type OfferRun = "activating" | "done"

function toOffer(sample: SampleOffer, index: number, run?: OfferRun): Offer {
  const { art, ...rest } = sample
  return {
    ...rest,
    state: run ?? sample.state,
    icon: offerArts[art],
    modules: sample.kind === "code" || sample.kind === "coupon" ? sampleMatrix(21, index + 7) : undefined,
  }
}

type OfferFilter = "all" | OfferKind

const offerFilters: readonly [OfferFilter, string][] = [
  ["all", "All"],
  ["activate", "To activate"],
  ["code", "Codes"],
  ["coupon", "Coupons"],
  ["info", "Info"],
]

const historyColumns: readonly DataTableColumn<SampleCardHistoryRow>[] = [
  { id: "kind", header: "Kind", cell: (r) => <Tag tone={r.spent ? "neutral" : "ok"}>{r.kind}</Tag> },
  { id: "what", header: "What", cell: (r) => <span className="block max-w-80 truncate">{r.what}</span> },
  {
    id: "amount",
    header: "Amount",
    align: "end",
    cell: (r) => <span className={cn("tabular-nums", !r.spent && "text-ok")}>{r.amount}</span>,
  },
  {
    id: "when",
    header: "When",
    align: "end",
    cell: (r) => <span className="text-muted-foreground tabular-nums">{r.when}</span>,
  },
]

function CardMain({
  card,
  runs,
  onActivate,
}: {
  card: SampleWalletCard
  runs: Record<string, OfferRun>
  onActivate: (ids: string[]) => void
}) {
  const [filter, setFilter] = useState<OfferFilter>("all")
  const [openId, setOpenId] = useState<string | null>(null)
  const list = (sampleWalletOffers[card.id] ?? []).map((o, index) => toOffer(o, index, runs[o.id]))
  const todo = list.filter((o) => o.state === "todo" && o.kind === "activate").map((o) => o.id)
  const shown = list.filter((o) => filter === "all" || o.kind === filter)
  const filters = offerFilters.filter(([k]) => k === "all" || list.some((o) => o.kind === k))
  const open = list.find((o) => o.id === openId) ?? null
  const index = sampleWalletCards.indexOf(card)
  return (
    <Pane>
      <div className="mb-2 grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
        <LoyaltyCardFace card={card} bars={sampleBars(61, index + 3)} />
        <div className="grid min-w-0 content-start gap-3">
          <div className="grid min-w-0 gap-0.5 text-sm">
            <span className="text-muted-foreground">Balance</span>
            <b className="text-[1.375rem] font-semibold tracking-tight tabular-nums">
              {card.balance} <small className="text-sm font-medium text-muted-foreground">{card.unit}</small>
            </b>
            <WidgetCard title="Balance over the last weeks" accent="ok" flush hideHeader className="mt-1 rounded-none">
              <WidgetChart kind="spark" values={card.trend} label="Balance over the last weeks" className="h-10" />
            </WidgetCard>
          </div>
          {card.progress !== undefined ? (
            <div className="grid min-w-0 gap-0.5 text-sm">
              <span className="text-muted-foreground">{card.stamps ? "Next reward" : "Tier"}</span>
              <b className="truncate text-[1.375rem] font-semibold tracking-tight">{card.progressTitle}</b>
              <Meter
                value={card.progress}
                label={card.stamps ? "Stamps to the next reward" : "Progress to the next tier"}
                tone="ok"
                className="mt-1"
              />
              <span className="truncate text-xs text-muted-foreground">{card.progressHint}</span>
            </div>
          ) : null}
          {card.expiring && (
            <p className="flex min-w-0 items-center gap-1.5 rounded-lg bg-warn-soft px-2.5 py-2 text-xs font-medium text-warn [&_svg]:size-3.5 [&_svg]:shrink-0">
              <Clock aria-hidden />
              <span className="min-w-0">{card.expiring}</span>
            </p>
          )}
          <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>Read by</span>
            <ActorTag actor={card.byActor} label={card.by} size="sm" />
            <span className="tabular-nums">· {card.updated}</span>
            <span className="min-w-0">· on {card.device}</span>
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button onClick={fn()}>
              <RefreshCw aria-hidden />
              Refresh balance
            </Button>
            <Button onClick={fn()}>
              <Eye aria-hidden />
              Show at the till
            </Button>
          </div>
        </div>
      </div>
      <SectionHead title="Offers">
        {todo.length > 0 ? (
          <Button size="sm" variant="agent" onClick={() => onActivate(todo)}>
            <Bot aria-hidden />
            Activate all {todo.length}
          </Button>
        ) : null}
      </SectionHead>
      {list.length === 0 ? (
        <Empty icon={giftIcon} title="No offers right now" description="The agent checks the app every morning." />
      ) : (
        <>
          <div role="group" aria-label="Offer kinds" className="flex min-w-0 flex-wrap gap-1.5">
            {filters.map(([k, label]) => (
              <Chip
                key={k}
                pressed={filter === k}
                count={k === "all" ? list.length : list.filter((o) => o.kind === k).length}
                onClick={() => setFilter(k)}
              >
                {label}
              </Chip>
            ))}
          </div>
          {shown.length === 0 ? (
            <Empty icon={giftIcon} title="Nothing of this kind" description="Try another filter." />
          ) : (
            <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(13.75rem,100%),1fr))] gap-3">
              {shown.map((o) => (
                <OfferCard key={o.id} offer={o} onActivate={(id) => onActivate([id])} onOpen={setOpenId} />
              ))}
            </div>
          )}
        </>
      )}
      <SectionHead title="History" />
      <DataTable
        label={`History of ${card.name}`}
        columns={historyColumns}
        rows={sampleWalletHistory[card.id] ?? []}
        getRowId={(r) => r.id}
        layout="table"
      />
      <OfferDialog
        offer={open}
        onClose={() => setOpenId(null)}
        onActivate={(id) => onActivate([id])}
        onRedeem={fn()}
        onOpenInApp={fn()}
        onCopy={fn()}
      />
    </Pane>
  )
}

const orderSource = <Source actor="agent" by="Built-in agent" text="read this from a Parcelo notification · 14:00" />
const ticketSource = <Source actor="mcp" by="Claude via MCP" text="found this in an email and checked it in the app" />
const subSource = (
  <Source actor="agent" by="Built-in agent" text="reads charges from Bankly and the store's billing page" />
)
const giftSource = <Source actor="mcp" by="Claude via MCP" text="added this from an email" />
const passSource = <Source actor="agent" by="Built-in agent" text="checks this every hour" />
const receiptSources: Record<string, ReactNode> = Object.fromEntries(
  sampleReceipts.map((r) => [r.id, <Source key={r.id} actor="agent" by="Built-in agent" text={r.sourceText} />]),
)

const passActions: Record<SamplePassKind, ReactNode> = {
  parking: (
    <>
      <Button variant="primary" onClick={fn()}>
        <Plus aria-hidden />
        Extend 1 hour
      </Button>
      <Button variant="danger-ghost" onClick={fn()}>
        Stop parking
      </Button>
    </>
  ),
  gym: (
    <Button variant="primary" onClick={fn()}>
      <Eye aria-hidden />
      Show entry code
    </Button>
  ),
  transit: (
    <Button variant="primary" onClick={fn()}>
      <Plus aria-hidden />
      Top up
    </Button>
  ),
}

function OrderPane({ id }: { id: string }) {
  const order = sampleOrders.find((o) => o.id === id) ?? sampleOrders[0]
  if (!order) return null
  return (
    <Pane>
      <OrderDetail
        title={order.title}
        subtitle={order.subtitle}
        storeName={order.storeName}
        color={order.storeColor}
        steps={order.steps}
        current={order.current}
        eta={order.eta}
        etaHint={order.etaHint}
        locker={order.locker ? { ...order.locker, modules: sampleMatrix(21, 14) } : undefined}
        onRevealCode={fn()}
        items={order.items}
        total={order.total}
        actions={
          <>
            <Button variant="primary" onClick={fn()}>
              <Box aria-hidden />
              Track in app
            </Button>
            {order.current < 3 && (
              <Button onClick={fn()}>
                <CalendarPlus aria-hidden />
                Change delivery
              </Button>
            )}
            <Button onClick={fn()}>
              <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
              Start a return
            </Button>
          </>
        }
        source={orderSource}
      />
    </Pane>
  )
}

function TicketPane({ id }: { id: string }) {
  const ticket = sampleTickets.find((t) => t.id === id) ?? sampleTickets[0]
  if (!ticket) return null
  return (
    <Pane>
      <TicketView
        appName={ticket.appName}
        color={ticket.color}
        icon={ticketArts[ticket.art]}
        date={ticket.date}
        headline={ticket.headline}
        title={ticket.title}
        subtitle={ticket.subtitle}
        time={ticket.time}
        fields={ticket.fields}
        modules={sampleMatrix(21, ticket.id.length + ticket.time.length)}
        actions={
          <>
            <Button variant="primary" onClick={fn()}>
              <Eye aria-hidden />
              Show full screen
            </Button>
            <Button onClick={fn()}>
              <CalendarPlus aria-hidden />
              Add to calendar
            </Button>
            <Button onClick={fn()}>
              <Globe aria-hidden />
              Directions
            </Button>
          </>
        }
        source={ticketSource}
      />
    </Pane>
  )
}

function SubPane({ id }: { id: string }) {
  const sub = sampleSubscriptions.find((s) => s.id === id) ?? sampleSubscriptions[0]
  if (!sub) return null
  const charges = sub.trial
    ? [{ id: "trial", what: "Trial started", date: "Nov 22", amount: "€0.00" }]
    : [
        { id: "nov", what: "Charged", date: "Nov 12", amount: eur(sub.price) },
        { id: "oct", what: "Charged", date: "Oct 12", amount: eur(sub.price) },
        { id: "sep", what: "Charged", date: "Sep 12", amount: eur(sub.price) },
      ]
  return (
    <Pane>
      <SubscriptionView
        name={sub.name}
        appName={sub.appName}
        color={sub.color}
        usage={sub.usage}
        price={eur(sub.price)}
        period={sub.period}
        nextCharge={sub.next}
        daysLeft={sub.daysLeft}
        yearTotal={eur(sub.period === "year" ? sub.price : sub.trial ? 0 : sub.price * 11)}
        yearHint={sub.trial ? "nothing yet" : sub.period === "year" ? "1 charge" : "11 charges"}
        charges={charges}
        trial={sub.trial ? { endsOn: sub.next, priceAfter: `${eur(sub.price)} a month` } : undefined}
        idle={sub.idleDays ? { days: sub.idleDays, spent: eur(sub.price * 1.4) } : undefined}
        onCancelTrial={fn()}
        onKeepTrial={fn()}
        actions={
          <>
            <Button onClick={fn()}>
              <Smartphone aria-hidden />
              Manage in app
            </Button>
            {!sub.trial && (
              <Button variant="danger-ghost" onClick={fn()}>
                Cancel subscription
              </Button>
            )}
          </>
        }
        source={subSource}
      />
    </Pane>
  )
}

function ReceiptPane({ id }: { id: string }) {
  const receipt = sampleReceipts.find((r) => r.id === id) ?? sampleReceipts[0]
  if (!receipt) return null
  return (
    <Pane>
      <ReceiptView
        store={receipt.store}
        appName={receipt.appName}
        color={receipt.color}
        date={receipt.date}
        number={receipt.number}
        lines={receipt.lines}
        total={receipt.total}
        bars={sampleBars(51, receipt.number.length * 13)}
        returnWindow={receipt.returnWindow}
        warranty={receipt.warranty}
        actions={
          <>
            {receipt.returnWindow && (
              <Button variant="primary" onClick={fn()}>
                <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
                Start a return
              </Button>
            )}
            <Button onClick={fn()}>
              <Download aria-hidden />
              Download PDF
            </Button>
          </>
        }
        source={receiptSources[receipt.id]}
      />
    </Pane>
  )
}

function GiftPane({ id }: { id: string }) {
  const gift = sampleGiftCards.find((g) => g.id === id) ?? sampleGiftCards[0]
  if (!gift) return null
  return (
    <Pane>
      <GiftCardView
        name={gift.name}
        number={gift.number}
        color={gift.color}
        balance={eur(gift.left)}
        total={eur(gift.of)}
        left={gift.left}
        of={gift.of}
        validUntil={gift.until}
        pinSlug={gift.slug}
        actions={
          <>
            <Button onClick={fn()}>
              <RefreshCw aria-hidden />
              Check balance
            </Button>
            <Button onClick={fn()}>
              <Globe aria-hidden />
              Use online
            </Button>
          </>
        }
        source={giftSource}
      />
    </Pane>
  )
}

function PassPane({ id }: { id: string }) {
  const pass = samplePasses.find((p) => p.id === id) ?? samplePasses[0]
  if (!pass) return null
  return (
    <Pane>
      <PassView
        name={pass.name}
        subtitle={pass.appName}
        color={pass.color}
        logo={passLogos[pass.kind]}
        value={pass.value}
        detail={pass.detail}
        used={pass.used}
        usedLabel={`${pass.name} used`}
        live={pass.live}
        fields={pass.fields}
        actions={passActions[pass.kind]}
        source={passSource}
      />
    </Pane>
  )
}

interface ItemRow {
  id: string
  icon: ReactNode
  iconTone?: SourceListItemProps["iconTone"]
  label: string
  description: string
  badge?: ReactNode
}

function itemRows(kind: ItemKind): readonly ItemRow[] {
  switch (kind) {
    case "orders":
      return sampleOrders.map((o) => ({
        id: o.id,
        icon: <AppIcon name={o.storeName} color={o.storeColor} size="sm" />,
        label: o.title,
        description: `${o.steps[o.current]?.label ?? ""} · ${o.eta}`,
        badge: o.locker ? <Tag tone="warn">Locker</Tag> : o.current === 3 ? <Tag tone="agent">Today</Tag> : undefined,
      }))
    case "tickets":
      return sampleTickets.map((t) => {
        const Icon = ticketIcons[t.art]
        return {
          id: t.id,
          icon: <Icon />,
          iconTone: t.tone,
          label: t.title,
          description: `${t.date} · ${t.time}`,
          badge: t.soon ? <Tag tone="primary">Today</Tag> : undefined,
        }
      })
    case "subs":
      return sampleSubscriptions.map((s) => ({
        id: s.id,
        icon: <AppIcon name={s.appName} color={s.color} size="sm" />,
        label: s.name,
        description: `${eur(s.price)} a ${s.period} · next ${s.next}`,
        badge: s.trial ? <Tag tone="danger">Trial</Tag> : s.idleDays ? <Tag tone="warn">Unused</Tag> : undefined,
      }))
    case "receipts":
      return sampleReceipts.map((r) => ({
        id: r.id,
        icon: <AppIcon name={r.appName} color={r.color} size="sm" />,
        label: r.store,
        description: `${r.date} · ${r.total}`,
        badge: r.returnWindow ? (
          <Tag tone={r.returnWindow.daysLeft < 10 ? "warn" : "neutral"}>{`${r.returnWindow.daysLeft} d to return`}</Tag>
        ) : undefined,
      }))
    case "gifts":
      return sampleGiftCards.map((g) => ({
        id: g.id,
        icon: <AppIcon name={g.appName} color={g.color} size="sm" />,
        label: g.name,
        description: `${eur(g.left)} of ${eur(g.of)} · until ${g.until}`,
        badge: g.soon ? <Tag tone="warn">Soon</Tag> : undefined,
      }))
    case "passes":
      return samplePasses.map((p) => ({
        id: p.id,
        icon: <AppIcon name={p.appName} color={p.color} size="sm" />,
        label: p.name,
        description: `${p.value} ${p.detail}`,
        badge: p.live ? (
          <Pill tone="agent" live>
            Live
          </Pill>
        ) : undefined,
      }))
    default:
      return samplePromoCodes.map((c) => ({
        id: c.code,
        icon: <AppIcon name={c.appName} color={c.color} size="sm" />,
        label: c.code,
        description: c.what,
        badge: c.state === "expiring" ? <Tag tone="warn">Today</Tag> : c.state === "used" ? <Tag>Used</Tag> : undefined,
      }))
  }
}

type Selection = Record<ItemKind, string>

const initialSelection: Selection = {
  orders: "or1",
  tickets: "tk1",
  subs: "s1",
  receipts: "rc1",
  gifts: "g1",
  passes: "p3",
  codes: "BREAD20",
}

function Detail({
  kind,
  item,
  card,
  runs,
  onActivate,
  onSelect,
}: {
  kind: Kind
  item: Selection
  card: SampleWalletCard
  runs: Record<string, OfferRun>
  onActivate: (ids: string[]) => void
  onSelect: (id: string) => void
}) {
  switch (kind) {
    case "cards":
      return <CardMain key={card.id} card={card} runs={runs} onActivate={onActivate} />
    case "codes":
      return (
        <Pane>
          <PromoCodesPane
            codes={samplePromoCodes}
            selectedCode={item.codes}
            onSelect={onSelect}
            onCopy={fn()}
            onAdd={fn()}
            onCheckout={fn()}
          />
        </Pane>
      )
    case "orders":
      return <OrderPane id={item.orders} />
    case "tickets":
      return <TicketPane id={item.tickets} />
    case "subs":
      return <SubPane id={item.subs} />
    case "receipts":
      return <ReceiptPane id={item.receipts} />
    case "gifts":
      return <GiftPane id={item.gifts} />
    default:
      return <PassPane id={item.passes} />
  }
}

function cardOf(id: string): SampleWalletCard {
  const found = sampleWalletCards.find((c) => c.id === id) ?? sampleWalletCards[0]
  if (!found) throw new Error(`unknown card ${id}`)
  return found
}

interface WalletPageProps {
  initialKind?: Kind
  initialCard?: string
  initialItem?: Partial<Selection>
}

const findOffers = (
  <Button variant="agent" onClick={fn()}>
    <Bot aria-hidden />
    Find new offers
  </Button>
)

const walletStatus = (
  <span className="tabular-nums">28 items · 5 need action · subscriptions {eur(monthly)} a month</span>
)

const monthlyNote = <span className="text-label text-muted-foreground tabular-nums">{eur(monthly)} a month</span>

function WalletPage({ initialKind = "cards", initialCard = "greenleaf", initialItem }: WalletPageProps) {
  const [kind, setKind] = useState<Kind>(initialKind)
  const [cardId, setCardId] = useState(initialCard)
  const [item, setItem] = useState<Selection>({ ...initialSelection, ...initialItem })
  const [runs, setRuns] = useState<Record<string, OfferRun>>({})
  const card = cardOf(cardId)
  const open = (k: Kind, id?: string) => {
    setKind(k)
    if (!id) return
    if (k === "cards") setCardId(id)
    else setItem((prev) => ({ ...prev, [k]: id }))
  }
  const activate = (ids: string[]) =>
    setRuns((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, "activating" as const])) }))
  const kindInfo = kinds.find((k) => k.id === kind)
  return (
    <PageShell
      section="wallet"
      subtitle="Cards, orders, tickets and more the agents collect"
      actions={findOffers}
      status={walletStatus}
    >
      <div className="flex h-full min-h-0 min-w-0 flex-col">
        <NeedsLane onOpen={open} />
        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 md:grid-cols-[18.75rem_minmax(0,1fr)]">
          <div className="grid min-h-0 min-w-0 content-start gap-4 overflow-y-auto border-border bg-background p-3 md:border-e">
            <SourceList label="Wallet sections">
              <SourceListGroup>
                {kinds.map((k) => (
                  <SourceListItem
                    key={k.id}
                    icon={k.icon}
                    label={k.label}
                    selected={k.id === kind}
                    count={k.count}
                    countLabel={k.countLabel}
                    onClick={() => open(k.id)}
                  />
                ))}
              </SourceListGroup>
            </SourceList>
            {kind === "cards" ? (
              <CardStack selected={cardId} onSelect={(id) => open("cards", id)} />
            ) : (
              <SourceList label={kindInfo?.label ?? ""}>
                <SourceListGroup label={kindInfo?.label} action={kind === "subs" ? monthlyNote : undefined}>
                  {itemRows(kind).map((row) => (
                    <SourceListItem
                      key={row.id}
                      icon={row.icon}
                      iconTone={row.iconTone}
                      label={row.label}
                      description={row.description}
                      badge={row.badge}
                      selected={item[kind] === row.id}
                      onClick={() => open(kind, row.id)}
                    />
                  ))}
                </SourceListGroup>
              </SourceList>
            )}
          </div>
          <div className="min-h-0 min-w-0 overflow-y-auto">
            <Detail
              kind={kind}
              item={item}
              card={card}
              runs={runs}
              onActivate={activate}
              onSelect={(id) => open("codes", id)}
            />
          </div>
        </div>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Wallet",
  component: WalletPage,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof WalletPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoOffers: Story = {
  args: { initialCard: "parcelo" },
}

export const ParcelInLocker: Story = {
  args: { initialKind: "orders", initialItem: { orders: "or2" } },
}

export const TrialEnding: Story = {
  args: { initialKind: "subs", initialItem: { subs: "s1" } },
}

export const PromoCodes: Story = {
  args: { initialKind: "codes" },
}

export const TrainTicket: Story = {
  args: { initialKind: "tickets", initialItem: { tickets: "tk2" } },
}

export const ReturnWindow: Story = {
  args: { initialKind: "receipts", initialItem: { receipts: "rc1" } },
}

export const GiftCard: Story = {
  args: { initialKind: "gifts" },
}

export const Parking: Story = {
  args: { initialKind: "passes", initialItem: { passes: "p3" } },
}
