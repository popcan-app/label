import { sampleBars, sampleMatrix } from "@popcan/storybook-kit"
import {
  ActorTag,
  AppIcon,
  appInk,
  Button,
  Chip,
  CopyButton,
  DataTable,
  Dialog,
  DialogClose,
  DialogContent,
  Empty,
  IconButton,
  KeyValueGrid,
  Meter,
  SegmentedControl,
  SegmentedControlItem,
  SourceList,
  SourceListGroup,
  SourceListItem,
  Tag,
  Pill,
  WalletFace,
  WalletStamps,
  WidgetChart,
  WidgetCode,
  cn,
  type ActorKind,
  type AppColor,
  type DataTableColumn,
  type SourceListItemProps,
  type TagProps,
  type WalletTone,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Box,
  CalendarPlus,
  Car,
  Check,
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
  TriangleAlert,
  Utensils,
  type LucideIcon,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type AppKey = "G" | "P" | "T" | "B" | "F" | "X" | "Y" | "R" | "A" | "M" | "O" | "W" | "V" | "E" | "C"

const apps: Record<AppKey, { name: string; color: AppColor }> = {
  G: { name: "Greenleaf Market", color: "green" },
  P: { name: "Parcelo", color: "amber" },
  T: { name: "Test Shop", color: "violet" },
  B: { name: "Bankly", color: "teal" },
  F: { name: "FitTrail", color: "pink" },
  X: { name: "StreamBox", color: "red" },
  Y: { name: "CloudNotes", color: "sky" },
  R: { name: "RailGo", color: "emerald" },
  A: { name: "SkyPort Air", color: "indigo" },
  M: { name: "CineMax", color: "purple" },
  O: { name: "Bookly", color: "gold" },
  W: { name: "Newsly", color: "charcoal" },
  V: { name: "CityMove", color: "teal" },
  E: { name: "Bean & Co", color: "brown" },
  C: { name: "Café Example", color: "orange" },
}

function AppMark({ app, size = "md" }: { app: AppKey; size?: "sm" | "md" | "lg" }) {
  return <AppIcon name={apps[app].name} color={apps[app].color} size={size} />
}

type Tone = NonNullable<TagProps["tone"]>

const softTone: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary-soft text-primary",
  agent: "bg-agent-soft text-agent",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  outline: "bg-transparent text-muted-foreground inset-ring inset-ring-border",
}

type CardId = "G" | "E" | "B" | "P"

interface LoyaltyCard {
  id: CardId
  app: AppKey
  tone: WalletTone
  kind: string
  balance: string
  unit?: string
  money: string
  tier?: string
  tierNext?: string
  tierPct?: number
  number: string
  expiring?: string
  trend: readonly number[]
  updated: string
  by: string
  device: string
  stamps?: readonly [number, number]
}

const cards: readonly LoyaltyCard[] = [
  {
    id: "G",
    app: "G",
    tone: "brand",
    kind: "Points",
    balance: "18,450",
    unit: "pts",
    money: "≈ €184",
    tier: "Gold",
    tierNext: "Platinum at 25,000",
    tierPct: 74,
    number: "GL 4400 1234 5678",
    expiring: "1,200 pts expire Dec 31",
    trend: [12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45],
    updated: "14:03",
    by: "Built-in agent",
    device: "Pixel-ish 6.1″",
  },
  {
    id: "E",
    app: "E",
    tone: "stage",
    kind: "Stamps",
    balance: "7",
    unit: "of 10",
    money: "3 to a free coffee",
    tierPct: 70,
    number: "BC-0042-7731",
    trend: [2, 3, 3, 4, 5, 5, 6, 7],
    updated: "Yesterday",
    by: "Claude via MCP",
    device: "Daily",
    stamps: [7, 10],
  },
  {
    id: "B",
    app: "B",
    tone: "primary",
    kind: "Cashback",
    balance: "€12.30",
    money: "paid out on the 1st",
    number: "•••• 4821",
    trend: [3, 4.2, 5, 6.8, 8, 9.1, 10.4, 12.3],
    updated: "08:00",
    by: "Built-in agent",
    device: "Daily",
  },
  {
    id: "P",
    app: "P",
    tone: "agent",
    kind: "Credit",
    balance: "€4.20",
    money: "for deliveries",
    number: "PC 77 0193",
    trend: [0, 0, 2, 2, 4.2, 4.2],
    updated: "Dec 2",
    by: "Built-in agent",
    device: "Daily",
  },
]

type OfferType = "activate" | "code" | "coupon" | "info"
type OfferState = "todo" | "done" | "later" | "info"

interface Offer {
  id: string
  type: OfferType
  st: OfferState
  title: string
  badge: string
  text: string
  long: string
  until: string
  art: LucideIcon
  tone: Tone
  terms: readonly string[]
  src: ActorKind
  srcDetail: string
  code?: string
}

const offers: Record<CardId, readonly Offer[]> = {
  G: [
    {
      id: "o1",
      type: "activate",
      st: "done",
      title: "Double points on dairy",
      badge: "×2 pts",
      text: "Milk, yoghurt and cheese earn double points.",
      long: "Every dairy product earns double points when you pay with your Greenleaf card. Points arrive within a day.",
      until: "Until Sunday",
      art: Star,
      tone: "primary",
      terms: ["Up to 400 extra points a week", "Online orders count too"],
      src: "agent",
      srcDetail: "Offers tab · 08:00",
    },
    {
      id: "o3",
      type: "activate",
      st: "todo",
      title: "Free coffee over €15",
      badge: "Free",
      text: "Spend €15 and get a coffee from the café corner.",
      long: "Activate once, then any shop over €15 gives you a coffee voucher on the receipt.",
      until: "No end date",
      art: Utensils,
      tone: "warn",
      terms: ["One coffee a day", "Not with other café offers"],
      src: "agent",
      srcDetail: "Offers tab · 08:00",
    },
    {
      id: "o4",
      type: "activate",
      st: "todo",
      title: "Weekend barbecue bundle",
      badge: "+300 pts",
      text: "Sausages, buns and charcoal together.",
      long: "Buy any three items from the barbecue shelf at the weekend and earn 300 extra points.",
      until: "Sat–Sun",
      art: Flame,
      tone: "danger",
      terms: ["Three different items", "Points arrive on Monday"],
      src: "agent",
      srcDetail: "Offers tab · 08:00",
    },
    {
      id: "o2",
      type: "code",
      st: "todo",
      title: "−20% on fresh bread",
      badge: "−20%",
      text: "Enter the code at checkout or show it at the till.",
      long: "Twenty per cent off all bread from the bakery counter. Online, enter the code at checkout; in the shop, show the QR.",
      code: "BREAD20",
      until: "Until Dec 8",
      art: Gift,
      tone: "warn",
      terms: ["Bakery counter only", "Once per customer"],
      src: "mcp",
      srcDetail: "From a newsletter in Mail",
    },
    {
      id: "o8",
      type: "coupon",
      st: "todo",
      title: "€5 off over €40",
      badge: "€5",
      text: "Show this coupon at the till. No activation needed.",
      long: "A paper-style coupon: the cashier scans the code before you pay.",
      until: "Until Dec 15",
      art: Receipt,
      tone: "ok",
      terms: ["Shop only, not online", "Not on tobacco or gift cards"],
      src: "agent",
      srcDetail: "Coupons tab · yesterday",
    },
    {
      id: "o9",
      type: "info",
      st: "info",
      title: "Christmas catalogue is out",
      badge: "New",
      text: "Prices for the holidays and pre-orders for turkey.",
      long: "Nothing to activate. The agent saved the catalogue so you can browse it and add items to Shopping.",
      until: "Dec 1–24",
      art: BookOpen,
      tone: "danger",
      terms: [],
      src: "agent",
      srcDetail: "Home screen of the app",
    },
    {
      id: "o5",
      type: "activate",
      st: "later",
      title: "Birthday bonus",
      badge: "+500 pts",
      text: "Appears in your birthday month.",
      long: "The app unlocks it in March. The agent will activate it then.",
      until: "In March",
      art: Gift,
      tone: "agent",
      terms: [],
      src: "agent",
      srcDetail: "Offers tab",
    },
  ],
  E: [
    {
      id: "o6",
      type: "activate",
      st: "todo",
      title: "Double stamp before 10:00",
      badge: "×2",
      text: "Weekdays",
      long: "Two stamps for every drink bought before ten on weekdays.",
      until: "Weekdays",
      art: Utensils,
      tone: "warn",
      terms: [],
      src: "agent",
      srcDetail: "Rewards tab",
    },
  ],
  B: [
    {
      id: "o7",
      type: "activate",
      st: "todo",
      title: "5% back at Greenleaf",
      badge: "5%",
      text: "Activate every month",
      long: "Cashback on card payments at Greenleaf, up to €10 a month.",
      until: "December",
      art: Percent,
      tone: "primary",
      terms: ["Up to €10 a month"],
      src: "agent",
      srcDetail: "Offers in Bankly",
    },
  ],
  P: [],
}

const offerTypes: Record<OfferType, { label: string; tone: Tone }> = {
  activate: { label: "To activate", tone: "agent" },
  code: { label: "Code", tone: "primary" },
  coupon: { label: "Coupon", tone: "ok" },
  info: { label: "Info", tone: "neutral" },
}

type OfferFilter = "all" | OfferType

const offerFilters: readonly [OfferFilter, string][] = [
  ["all", "All"],
  ["activate", "To activate"],
  ["code", "Codes"],
  ["coupon", "Coupons"],
  ["info", "Info"],
]

interface HistoryRow {
  id: string
  kind: string
  what: string
  amount: string
  when: string
}

const history: Record<CardId, readonly HistoryRow[]> = {
  G: [
    { id: "h1", kind: "Earned", what: "Weekly shop · Main St", amount: "+1,120", when: "Dec 3" },
    { id: "h2", kind: "Promo", what: "Double points on dairy", amount: "+200", when: "Today" },
    { id: "h3", kind: "Spent", what: "Coffee voucher", amount: "−500", when: "Nov 29" },
    { id: "h4", kind: "Earned", what: "Online order", amount: "+340", when: "Nov 26" },
  ],
  E: [{ id: "h5", kind: "Stamp", what: "Flat white", amount: "+1", when: "Yesterday" }],
  B: [{ id: "h6", kind: "Cashback", what: "Greenleaf Market", amount: "+€2.10", when: "Dec 3" }],
  P: [{ id: "h7", kind: "Credit", what: "Late delivery refund", amount: "+€2.20", when: "Dec 2" }],
}

type CodeState = "active" | "expiring" | "used"

interface PromoCode {
  code: string
  app: AppKey
  what: string
  exp: string
  left: number
  src: ActorKind
  srcText: string
  st: CodeState
}

const codes: readonly PromoCode[] = [
  {
    code: "BREAD20",
    app: "G",
    what: "−20% on fresh bread",
    exp: "Sun",
    left: 3,
    src: "agent",
    srcText: "from a push notification",
    st: "active",
  },
  {
    code: "WELCOME-5",
    app: "P",
    what: "€5 off the next delivery",
    exp: "Dec 31",
    left: 27,
    src: "agent",
    srcText: "from an email",
    st: "active",
  },
  {
    code: "BEAN2FOR1",
    app: "E",
    what: "Two coffees for one",
    exp: "Today",
    left: 0,
    src: "mcp",
    srcText: "from the app's Offers tab",
    st: "expiring",
  },
  {
    code: "SPRING24",
    app: "G",
    what: "€3 off over €30",
    exp: "Mar 31",
    left: 117,
    src: "you",
    srcText: "",
    st: "active",
  },
  {
    code: "FREESHIP",
    app: "T",
    what: "Free shipping",
    exp: "Nov 30",
    left: -4,
    src: "agent",
    srcText: "from an SMS",
    st: "used",
  },
]

interface Order {
  id: string
  app: AppKey
  store: AppKey
  title: string
  no: string
  step: number
  steps: readonly string[]
  when: string
  whenSub: string
  locker?: { n: number; slug: string; days: number }
  items: readonly { id: string; name: string; qty: string; price: string }[]
  total: string
}

const orders: readonly Order[] = [
  {
    id: "or1",
    app: "P",
    store: "G",
    title: "Greenleaf online order",
    no: "EX-2041",
    step: 3,
    steps: ["Ordered", "Shipped", "At depot", "Out for delivery", "Delivered"],
    when: "Today 16:00–18:00",
    whenSub: "Courier is 6 stops away",
    items: [
      { id: "i1", name: "Oat milk 1 L", qty: "×4", price: "€5.16" },
      { id: "i2", name: "Rye bread", qty: "×1", price: "€2.40" },
      { id: "i3", name: "Coffee beans 500 g", qty: "×1", price: "€7.49" },
    ],
    total: "€15.05",
  },
  {
    id: "or2",
    app: "P",
    store: "T",
    title: "Phone case",
    no: "EX-1988",
    step: 4,
    steps: ["Ordered", "Shipped", "At depot", "In locker", "Picked up"],
    when: "Pick up by Sat 6 Dec",
    whenSub: "Locker 14 · Main St station",
    locker: { n: 14, slug: "parcelo-locker-1988", days: 2 },
    items: [{ id: "i4", name: "Phone case, clear", qty: "×1", price: "€12.90" }],
    total: "€12.90",
  },
  {
    id: "or3",
    app: "T",
    store: "T",
    title: "Wireless earbuds",
    no: "TS-5512",
    step: 1,
    steps: ["Ordered", "Shipped", "In transit", "Out for delivery", "Delivered"],
    when: "Tue 9 Dec",
    whenSub: "Estimated by the shop",
    items: [{ id: "i5", name: "Wireless earbuds", qty: "×1", price: "€59.00" }],
    total: "€59.00",
  },
]

interface EventTicket {
  id: string
  app: AppKey
  icon: LucideIcon
  title: string
  sub: string
  date: string
  time: string
  big: string
  fields: readonly [string, string][]
  tone: NonNullable<SourceListItemProps["iconTone"]>
  soon?: boolean
}

const tickets: readonly EventTicket[] = [
  {
    id: "tk1",
    app: "C",
    icon: Utensils,
    tone: "ok",
    title: "Café Example",
    sub: "Table for 2",
    date: "Today",
    time: "19:00",
    big: "19:00",
    fields: [
      ["Guests", "2"],
      ["Table", "Window"],
      ["Booking", "CX-55"],
    ],
    soon: true,
  },
  {
    id: "tk2",
    app: "R",
    icon: TrainFront,
    tone: "ok",
    title: "Testville → Example City",
    sub: "EXR 412",
    date: "Fri 5 Dec",
    time: "07:42",
    big: "TSV → EXC",
    fields: [
      ["Car", "6"],
      ["Seat", "41"],
      ["Platform", "3"],
    ],
  },
  {
    id: "tk3",
    app: "M",
    icon: Film,
    tone: "agent",
    title: "The Long Example",
    sub: "CineMax Central",
    date: "Sat 6 Dec",
    time: "20:30",
    big: "Hall 2",
    fields: [
      ["Row", "F"],
      ["Seats", "7–8"],
      ["Length", "2 h 14 min"],
    ],
  },
  {
    id: "tk4",
    app: "A",
    icon: Plane,
    tone: "primary",
    title: "Testville → Sample Bay",
    sub: "SkyPort Air PX 204",
    date: "Sun 21 Dec",
    time: "09:55",
    big: "TSV → SMB",
    fields: [
      ["Boarding", "09:10"],
      ["Gate", "B12"],
      ["Seat", "14C"],
    ],
  },
]

interface Subscription {
  id: string
  app: AppKey
  name: string
  price: number
  per: "month" | "year"
  next: string
  left: number
  trial?: boolean
  idle?: number
  used: string
}

const subs: readonly Subscription[] = [
  {
    id: "s1",
    app: "Y",
    name: "CloudNotes Pro",
    price: 4.99,
    per: "month",
    next: "Sat 6 Dec",
    left: 2,
    trial: true,
    used: "Used yesterday",
  },
  {
    id: "s2",
    app: "X",
    name: "StreamBox Standard",
    price: 9.99,
    per: "month",
    next: "Fri 12 Dec",
    left: 8,
    used: "Used 3 days ago",
  },
  {
    id: "s3",
    app: "W",
    name: "Newsly Digital",
    price: 6,
    per: "month",
    next: "Mon 15 Dec",
    left: 11,
    idle: 41,
    used: "Not opened for 41 days",
  },
  {
    id: "s4",
    app: "F",
    name: "FitTrail Pro",
    price: 29.99,
    per: "year",
    next: "Mar 3, 2027",
    left: 89,
    used: "Used today",
  },
]

interface StoreReceipt {
  id: string
  app: AppKey
  store: string
  date: string
  total: string
  lines: readonly [string, string][]
  ret?: readonly [number, number]
  warranty?: string
  no: string
}

const receipts: readonly StoreReceipt[] = [
  {
    id: "rc1",
    app: "T",
    store: "Test Shop",
    date: "Nov 28",
    total: "€59.00",
    lines: [["Wireless earbuds", "59.00"]],
    ret: [8, 14],
    warranty: "Until Nov 28, 2028",
    no: "TS-5512",
  },
  {
    id: "rc2",
    app: "G",
    store: "Greenleaf Market · Main St",
    date: "Dec 3",
    total: "€42.10",
    lines: [
      ["Oat milk 1 L ×4", "5.16"],
      ["Rye bread", "2.40"],
      ["Apples 1 kg", "2.69"],
      ["Coffee beans", "7.49"],
      ["Detergent", "11.90"],
      ["Olive oil", "12.46"],
    ],
    ret: [13, 14],
    no: "GL-88412",
  },
  {
    id: "rc3",
    app: "E",
    store: "Bean & Co",
    date: "Yesterday",
    total: "€3.40",
    lines: [["Flat white", "3.40"]],
    no: "BC-2210",
  },
]

interface GiftCard {
  id: string
  app: AppKey
  tone: WalletTone
  name: string
  left: number
  of: number
  exp: string
  slug?: string
  no: string
  soon?: boolean
}

const gifts: readonly GiftCard[] = [
  {
    id: "g1",
    app: "O",
    tone: "danger",
    name: "Bookly gift card",
    left: 18.5,
    of: 25,
    exp: "Jun 30, 2027",
    slug: "bookly-gift-pin",
    no: "BK •••• 8812",
  },
  {
    id: "g2",
    app: "G",
    tone: "brand",
    name: "Greenleaf voucher",
    left: 10,
    of: 10,
    exp: "Dec 31",
    no: "GV-1020-77",
    soon: true,
  },
]

interface Pass {
  id: string
  app: AppKey
  kind: "transit" | "gym" | "parking"
  tone: WalletTone
  name: string
  bal: string
  sub: string
  pct?: number
  detail: readonly [string, string][]
  live?: boolean
}

const passes: readonly Pass[] = [
  {
    id: "p1",
    app: "V",
    kind: "transit",
    tone: "primary",
    name: "CityMove card",
    bal: "€7.40",
    sub: "12 rides this month",
    detail: [
      ["Last ride", "Today 08:12 · Line 4"],
      ["Auto top-up", "Off"],
      ["Card", "CM 0042 1180"],
    ],
  },
  {
    id: "p2",
    app: "F",
    kind: "gym",
    tone: "danger",
    name: "Gym membership",
    bal: "9 of 12",
    sub: "visits left · until Jan 15",
    pct: 25,
    detail: [
      ["Club", "Example Fitness, Main St"],
      ["Last visit", "Today 07:30"],
    ],
  },
  {
    id: "p3",
    app: "V",
    kind: "parking",
    tone: "stage",
    name: "Parking · Zone B",
    bal: "0:42",
    sub: "ends at 15:02",
    pct: 70,
    detail: [
      ["Car", "EX-123-T"],
      ["Rate", "€1.80 an hour"],
      ["Started", "13:02"],
    ],
    live: true,
  },
]

type Kind = "cards" | "orders" | "tickets" | "subs" | "receipts" | "gifts" | "passes" | "codes"

const kinds: readonly { id: Kind; label: string; icon: LucideIcon; count: number }[] = [
  { id: "cards", label: "Cards", icon: CreditCard, count: cards.length },
  { id: "orders", label: "Orders", icon: Box, count: orders.length },
  { id: "tickets", label: "Tickets", icon: Ticket, count: tickets.length },
  { id: "subs", label: "Subscriptions", icon: Repeat, count: subs.length },
  { id: "receipts", label: "Receipts", icon: Receipt, count: receipts.length },
  { id: "gifts", label: "Gift cards", icon: Gift, count: gifts.length },
  { id: "passes", label: "Passes", icon: IdCard, count: passes.length },
  { id: "codes", label: "Promo codes", icon: Percent, count: codes.length },
]

interface Need {
  kind: Kind
  id: string
  icon: LucideIcon
  big: string
  text: string
  action: string
  tone: Tone
}

const needs: readonly Need[] = [
  { kind: "passes", id: "p3", icon: Car, big: "42 min", text: "Parking, zone B", action: "Extend", tone: "warn" },
  {
    kind: "tickets",
    id: "tk1",
    icon: Utensils,
    big: "19:00",
    text: "Café Example, table for 2",
    action: "Show booking",
    tone: "primary",
  },
  {
    kind: "orders",
    id: "or2",
    icon: Box,
    big: "2 days",
    text: "Parcel in locker 14",
    action: "Show code",
    tone: "warn",
  },
  {
    kind: "subs",
    id: "s1",
    icon: Repeat,
    big: "Sat",
    text: "CloudNotes trial ends",
    action: "Cancel trial",
    tone: "danger",
  },
  {
    kind: "receipts",
    id: "rc1",
    icon: Receipt,
    big: "8 days",
    text: "Return the earbuds",
    action: "Start return",
    tone: "ok",
  },
]

const eur = (n: number) => `€${n.toFixed(2)}`
const monthly = subs.reduce((sum, s) => sum + (s.per === "year" ? s.price / 12 : s.price), 0)
const totalItems = kinds.reduce((sum, k) => sum + k.count, 0)

function Pane({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid min-w-0 content-start gap-4 p-5", className)}>{children}</div>
}

function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h2>
      {children}
    </div>
  )
}

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 rounded-xl bg-card p-3.5 text-card-foreground shadow-card", className)}>{children}</div>
  )
}

function Stat({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <Panel className={cn("grid content-start gap-1", className)}>
      <span className="truncate text-xs text-muted-foreground">{label}</span>
      {children}
    </Panel>
  )
}

function Source({ by, text }: { by: string; text: string }) {
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <ActorTag actor={by.includes("MCP") ? "mcp" : "agent"} label={by} size="sm" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{text}</span>
    </p>
  )
}

function DetailHead({
  app,
  icon,
  title,
  sub,
  children,
}: {
  app?: AppKey
  icon?: ReactNode
  title: string
  sub: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      {app ? <AppMark app={app} size="lg" /> : icon}
      <div className="grid min-w-0 flex-1">
        <h2 className="truncate text-xl font-semibold" title={title} dir="auto">
          {title}
        </h2>
        <div className="min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">{sub}</div>
      </div>
      {children}
    </div>
  )
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
}

const needTone: Record<Tone, string> = {
  neutral: "[--nt:var(--color-muted-foreground)]",
  primary: "[--nt:var(--color-primary)]",
  agent: "[--nt:var(--color-agent)]",
  ok: "[--nt:var(--color-ok)]",
  warn: "[--nt:var(--color-warn)]",
  danger: "[--nt:var(--color-danger)]",
  outline: "[--nt:var(--color-muted-foreground)]",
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
          {String(needs.length)}
        </Tag>
        <span className="ms-auto min-w-0 truncate text-label text-muted-foreground">Sorted by what runs out first</span>
      </div>
      <ul className="grid min-w-0 auto-cols-[minmax(10.5rem,1fr)] grid-flow-col gap-2.5 overflow-x-auto px-0.5 pt-0.5 pb-1 [scrollbar-width:none]">
        {needs.map((n) => {
          const Icon = n.icon
          return (
            <li key={n.id} className="grid min-w-0">
              <button
                type="button"
                onClick={() => onOpen(n.kind, n.id)}
                className={cn(
                  "squircle grid min-w-0 grid-rows-[auto_auto_1fr] gap-0.75 rounded-2xl bg-[color-mix(in_oklab,var(--nt)_11%,var(--color-surface))] p-3 text-start text-foreground shadow-raise not-disabled:hover:bg-[color-mix(in_oklab,var(--nt)_16%,var(--color-surface))]",
                  needTone[n.tone],
                )}
              >
                <span className="flex min-w-0 items-center justify-between gap-2">
                  <span
                    aria-hidden
                    className="squircle grid size-6.5 shrink-0 place-items-center rounded-lg bg-(--nt)/18 text-(--nt) [&_svg]:size-3.5"
                  >
                    <Icon />
                  </span>
                  <b className="min-w-0 truncate text-[1.375rem] leading-none font-semibold tracking-tight text-[color-mix(in_oklab,var(--nt)_75%,var(--color-foreground))] tabular-nums">
                    {n.big}
                  </b>
                </span>
                <span className="mt-1.5 truncate text-xs font-medium" dir="auto" title={n.text}>
                  {n.text}
                </span>
                <span className="inline-flex min-w-0 items-center gap-0.5 self-end justify-self-start text-2xs font-semibold text-[color-mix(in_oklab,var(--nt)_80%,var(--color-foreground))] [&_svg]:size-3.5 rtl:[&_svg]:-scale-x-100">
                  <span className="min-w-0 truncate">{n.action}</span>
                  <ArrowRight aria-hidden />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const cardCodes: Record<CardId, ReactNode> = {
  G: <CardCode card="G" />,
  E: <CardCode card="E" />,
  B: <CardCode card="B" />,
  P: <CardCode card="P" />,
}

function CardCode({ card }: { card: CardId }) {
  const number = cards.find((c) => c.id === card)?.number
  return <WidgetCode kind="barcode" bars={sampleBars(61, card.charCodeAt(0))} label="Card barcode" caption={number} />
}

function CardFace({ card, compact = false }: { card: LoyaltyCard; compact?: boolean }) {
  const app = apps[card.app]
  return (
    <WalletFace
      name={app.name}
      subtitle={card.tier ? `${card.kind} · ${card.tier}` : card.kind}
      color={app.color}
      balance={card.balance}
      unit={card.unit}
      compact={compact}
      code={compact ? undefined : cardCodes[card.id]}
    >
      {card.stamps ? (
        <WalletStamps
          have={card.stamps[0]}
          of={card.stamps[1]}
          label={`${card.stamps[0]} of ${card.stamps[1]} stamps`}
        />
      ) : (
        card.money
      )}
    </WalletFace>
  )
}

const addCardButton = (
  <IconButton label="Add a card" size="sm" onClick={fn()}>
    <Plus aria-hidden />
  </IconButton>
)

const giftIcon = <Gift />
const percentIcon = <Percent />
const alertIcon = <TriangleAlert aria-hidden />
const clockIcon = <Clock aria-hidden />

function CardStack({ selected, onSelect }: { selected: CardId; onSelect: (id: CardId) => void }) {
  return (
    <div className="grid min-w-0 gap-3">
      <SectionHead title="Cards">{addCardButton}</SectionHead>
      <div role="group" aria-label="Cards" className="grid min-w-0">
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === selected}
            onClick={() => onSelect(c.id)}
            className="relative -mt-13 block min-w-0 rounded-2xl text-start outline-none transition-[translate,margin] first:mt-0 not-disabled:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:mb-14 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-ring motion-reduce:transition-none [[aria-pressed=true]+&]:mt-0"
          >
            <CardFace card={c} compact />
          </button>
        ))}
      </div>
      <Panel className="mt-1 grid gap-0.5 p-3 text-2xs text-muted-foreground">
        <span>All cards</span>
        <b className="text-xl font-semibold text-foreground tabular-nums">≈ €203</b>
        <span>in points, cashback and credit</span>
      </Panel>
    </div>
  )
}

type OfferRun = "activating" | "done"

const artTone: Record<Tone, string> = {
  neutral: "[--ot:var(--color-muted-foreground)]",
  primary: "[--ot:var(--color-primary)]",
  agent: "[--ot:var(--color-agent)]",
  ok: "[--ot:var(--color-ok)]",
  warn: "[--ot:var(--color-warn)]",
  danger: "[--ot:var(--color-danger)]",
  outline: "[--ot:var(--color-muted-foreground)]",
}

function OfferArt({ offer, big = false }: { offer: Offer; big?: boolean }) {
  const Icon = offer.art
  return (
    <span
      aria-hidden
      data-art=""
      className={cn(
        "squircle relative grid w-full shrink-0 place-items-center overflow-hidden text-paper",
        "bg-(--ot) bg-[radial-gradient(120%_90%_at_85%_10%,color-mix(in_oklab,var(--ot),var(--color-paper)_35%),transparent_60%),linear-gradient(145deg,color-mix(in_oklab,var(--ot),var(--color-paper)_12%),color-mix(in_oklab,var(--ot),var(--color-stage)_22%))]",
        big ? "aspect-[16/7] rounded-2xl" : "aspect-[2/1]",
        artTone[offer.tone],
      )}
    >
      <span
        className={cn(
          "squircle relative grid -rotate-6 place-items-center bg-paper/18 shadow-raise",
          big ? "size-18 rounded-3xl [&_svg]:size-9.5" : "size-14 rounded-2xl [&_svg]:size-7.5",
        )}
      >
        <Icon />
      </span>
      <span
        className={cn(
          "absolute start-2.5 top-2.5 max-w-[80%] truncate rounded-full bg-paper/92 font-bold tracking-tight text-[color-mix(in_oklab,var(--ot),var(--color-paper-foreground)_45%)] tabular-nums",
          big ? "px-3 py-1 text-[0.9375rem]" : "px-2.25 py-0.75 text-xs",
        )}
      >
        {offer.badge}
      </span>
    </span>
  )
}

function OfferAction({
  offer,
  run,
  onActivate,
  onOpen,
}: {
  offer: Offer
  run?: OfferRun
  onActivate: () => void
  onOpen: () => void
}) {
  if (offer.st === "done" || run === "done")
    return (
      <Tag tone="ok">
        <Check aria-hidden />
        Activated
      </Tag>
    )
  if (offer.st === "later") return <Tag>Not yet</Tag>
  if (run === "activating")
    return (
      <Tag tone="agent" role="status">
        <RefreshCw aria-hidden className="motion-safe:animate-spin" />
        Activating
      </Tag>
    )
  if (offer.type === "activate")
    return (
      <Button size="sm" variant="agent" onClick={onActivate}>
        Activate
      </Button>
    )
  if (offer.type === "code")
    return (
      <Button size="sm" onClick={onOpen}>
        <Percent aria-hidden />
        Show code
      </Button>
    )
  if (offer.type === "coupon")
    return (
      <Button size="sm" onClick={onOpen}>
        <Eye aria-hidden />
        Show at till
      </Button>
    )
  return (
    <Button size="sm" variant="ghost" onClick={onOpen}>
      Details
    </Button>
  )
}

function OfferCard({
  offer,
  run,
  onActivate,
  onOpen,
}: {
  offer: Offer
  run?: OfferRun
  onActivate: () => void
  onOpen: () => void
}) {
  const type = offerTypes[offer.type]
  return (
    <article
      data-state={offer.st}
      className={cn(
        "squircle grid min-w-0 grid-rows-[auto_1fr_auto] overflow-hidden rounded-2xl bg-card text-card-foreground shadow-tile",
        offer.st === "later" && "opacity-60",
        offer.st === "done" && "[&_[data-art]]:saturate-50",
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${offer.title}, details`}
        className="grid min-w-0 content-start text-start outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <OfferArt offer={offer} />
        <span className="grid min-w-0 gap-0.75 px-3 pt-2.5 pb-1">
          <span className="flex min-w-0 items-center justify-between gap-1.5">
            <Tag tone={type.tone}>{type.label}</Tag>
            <span className="min-w-0 truncate text-2xs text-muted-foreground tabular-nums">{offer.until}</span>
          </span>
          <b className="min-w-0 text-sm leading-snug font-semibold [overflow-wrap:anywhere]" dir="auto">
            {offer.title}
          </b>
          <span className="line-clamp-2 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]" dir="auto">
            {offer.text}
          </span>
        </span>
      </button>
      <div className="flex min-w-0 flex-wrap items-center gap-1.5 px-3 pt-1.5 pb-3">
        <ActorTag actor={offer.src} size="sm" />
        <span className="ms-auto flex min-w-0">
          <OfferAction offer={offer} run={run} onActivate={onActivate} onOpen={onOpen} />
        </span>
      </div>
    </article>
  )
}

function OfferDialog({
  offer,
  onClose,
  onActivate,
}: {
  offer: Offer | null
  onClose: () => void
  onActivate: (id: string) => void
}) {
  const type = offer ? offerTypes[offer.type] : null
  return (
    <Dialog open={offer !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      {offer && type && (
        <DialogContent
          title={offer.title}
          footer={
            <>
              {offer.type === "activate" && offer.st === "todo" && (
                <Button
                  variant="agent"
                  onClick={() => {
                    onActivate(offer.id)
                    onClose()
                  }}
                >
                  Activate
                </Button>
              )}
              {offer.type === "code" && (
                <Button variant="primary" onClick={fn()}>
                  Use in the app
                </Button>
              )}
              {offer.type === "info" && (
                <Button variant="primary" onClick={fn()}>
                  Open in the app
                </Button>
              )}
              <DialogClose asChild>
                <Button>Close</Button>
              </DialogClose>
            </>
          }
        >
          <div className="grid min-w-0 gap-3">
            <OfferArt offer={offer} big />
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Tag tone={type.tone}>{type.label}</Tag>
              <span className="text-xs text-muted-foreground tabular-nums">{offer.until}</span>
            </div>
            <p className="min-w-0 [overflow-wrap:anywhere]" dir="auto">
              {offer.long}
            </p>
            {offer.code && (
              <div className="flex min-w-0 flex-wrap items-center gap-3">
                <WidgetCode
                  kind="qr"
                  modules={sampleMatrix(21, offer.code.length)}
                  label="Offer code"
                  className="w-28"
                />
                <div className="grid min-w-0 gap-1">
                  <span className="text-xs text-muted-foreground">Code</span>
                  <span className="flex min-w-0 items-center gap-1">
                    <code className="min-w-0 truncate font-mono text-base">{offer.code}</code>
                    <CopyButton copyLabel={`Copy ${offer.code}`} onClick={fn()} />
                  </span>
                </div>
              </div>
            )}
            {offer.type === "coupon" && (
              <div className="grid min-w-0 justify-items-center gap-2">
                <WidgetCode
                  kind="qr"
                  modules={sampleMatrix(21, offer.id.length * 5)}
                  label="Coupon code"
                  className="w-40"
                />
                <span className="text-xs text-muted-foreground">
                  Turn the brightness up and show it to the cashier.
                </span>
              </div>
            )}
            {offer.terms.length > 0 && (
              <ul className="grid min-w-0 gap-1">
                {offer.terms.map((t) => (
                  <li
                    key={t}
                    className="flex min-w-0 items-start gap-2 [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-ok"
                  >
                    <Check aria-hidden />
                    <span className="min-w-0" dir="auto">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span>Found by</span>
              <ActorTag actor={offer.src} size="sm" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{offer.srcDetail}</span>
            </p>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

const historyColumns: readonly DataTableColumn<HistoryRow>[] = [
  {
    id: "kind",
    header: "Kind",
    cell: (r) => <Tag tone={r.amount.startsWith("−") ? "neutral" : "ok"}>{r.kind}</Tag>,
  },
  { id: "what", header: "What", cell: (r) => <span className="block max-w-80 truncate">{r.what}</span> },
  {
    id: "amount",
    header: "Amount",
    align: "end",
    cell: (r) => <span className={cn("tabular-nums", !r.amount.startsWith("−") && "text-ok")}>{r.amount}</span>,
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
  card: LoyaltyCard
  runs: Record<string, OfferRun>
  onActivate: (ids: string[]) => void
}) {
  const [filter, setFilter] = useState<OfferFilter>("all")
  const [open, setOpen] = useState<Offer | null>(null)
  const list = offers[card.id]
  const todo = list.filter((o) => o.st === "todo" && o.type === "activate" && !runs[o.id]).map((o) => o.id)
  const shown = list.filter((o) => filter === "all" || o.type === filter)
  const filters = offerFilters.filter(([k]) => k === "all" || list.some((o) => o.type === k))
  return (
    <Pane>
      <div className="mb-2 grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
        <CardFace card={card} />
        <div className="grid min-w-0 content-start gap-3">
          <div className="grid min-w-0 gap-0.5 text-sm">
            <span className="text-muted-foreground">Balance</span>
            <b className="text-[1.375rem] font-semibold tracking-tight tabular-nums">
              {card.balance} <small className="text-sm font-medium text-muted-foreground">{card.unit}</small>
            </b>
            <WidgetChart
              kind="spark"
              values={card.trend}
              label="Balance over the last weeks"
              className="mt-1 h-10 [--wa-ink:var(--color-ok)] [--wa-muted:var(--color-muted-foreground)] [--wa-track:var(--color-muted)]"
            />
          </div>
          {card.tierPct ? (
            <div className="grid min-w-0 gap-0.5 text-sm">
              <span className="text-muted-foreground">{card.stamps ? "Next reward" : "Tier"}</span>
              <b className="truncate text-[1.375rem] font-semibold tracking-tight">
                {card.stamps ? "Free coffee" : card.tier}
              </b>
              <Meter
                value={card.tierPct}
                label={card.stamps ? "Stamps to the next reward" : "Progress to the next tier"}
                tone="ok"
                className="mt-1"
              />
              <span className="truncate text-xs text-muted-foreground">
                {card.tierNext ?? (card.stamps ? `${card.stamps[1] - card.stamps[0]} stamps to go` : "")}
              </span>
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
            <ActorTag actor={card.by.includes("MCP") ? "mcp" : "agent"} label={card.by} size="sm" />
            <span className="tabular-nums">· {card.updated}</span>
            <span className="min-w-0">· on {card.device}</span>
          </p>
          <Actions>
            <Button onClick={fn()}>
              <RefreshCw aria-hidden />
              Refresh balance
            </Button>
            <Button onClick={fn()}>
              <Eye aria-hidden />
              Show at the till
            </Button>
          </Actions>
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
                count={k === "all" ? list.length : list.filter((o) => o.type === k).length}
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
                <OfferCard
                  key={o.id}
                  offer={o}
                  run={runs[o.id]}
                  onActivate={() => onActivate([o.id])}
                  onOpen={() => setOpen(o)}
                />
              ))}
            </div>
          )}
        </>
      )}
      <SectionHead title="History" />
      <DataTable
        label={`History of ${apps[card.app].name}`}
        columns={historyColumns}
        rows={history[card.id]}
        getRowId={(r) => r.id}
        layout="table"
      />
      <OfferDialog offer={open} onClose={() => setOpen(null)} onActivate={(id) => onActivate([id])} />
    </Pane>
  )
}

const codesIcon = (
  <span
    aria-hidden
    className="grid size-12 shrink-0 place-items-center rounded-xl bg-agent-soft text-agent [&_svg]:size-6"
  >
    <Percent />
  </span>
)

type CodeFilter = "active" | "used" | "all"

function CodesMain({ selected, onSelect }: { selected: string; onSelect: (code: string) => void }) {
  const [filter, setFilter] = useState<CodeFilter>("active")
  const list = codes.filter((c) => filter === "all" || c.st === filter || (filter === "active" && c.st === "expiring"))
  const current = codes.find((c) => c.code === selected)
  return (
    <Pane>
      <DetailHead icon={codesIcon} title="Promo codes" sub="Agents add codes they find in apps, emails and texts">
        <SegmentedControl aria-label="Codes" value={filter} onValueChange={(v) => setFilter(v as CodeFilter)}>
          <SegmentedControlItem value="active">Active</SegmentedControlItem>
          <SegmentedControlItem value="used">Used</SegmentedControlItem>
          <SegmentedControlItem value="all">All</SegmentedControlItem>
        </SegmentedControl>
      </DetailHead>
      {list.length === 0 ? (
        <Empty
          icon={percentIcon}
          title="No codes here"
          description="Agents add codes they find in apps, emails and texts."
        />
      ) : (
        <ul
          aria-label="Promo codes"
          className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(15.625rem,100%),1fr))] gap-3"
        >
          {list.map((c) => (
            <li
              key={c.code}
              data-selected={c.code === selected || undefined}
              className={cn(
                "relative grid min-w-0 gap-2 overflow-hidden rounded-xl bg-surface p-3 shadow-indicator data-selected:inset-ring-2 data-selected:inset-ring-primary",
                c.st === "used" && "opacity-55",
              )}
            >
              <span aria-hidden className={cn("absolute inset-y-0 start-0 w-1", appFill[apps[c.app].color])} />
              <Notch side="start" className="top-[58%]" />
              <Notch side="end" className="top-[58%]" />
              <button
                type="button"
                aria-pressed={c.code === selected}
                onClick={() => onSelect(c.code)}
                className="flex min-w-0 items-center gap-2.5 rounded-lg text-start"
              >
                <AppMark app={c.app} size="sm" />
                <span className="grid min-w-0 flex-1 leading-snug">
                  <b className="truncate text-sm font-bold" dir="auto" title={c.what}>
                    {c.what}
                  </b>
                  <span className="truncate text-xs text-muted-foreground">{apps[c.app].name}</span>
                </span>
              </button>
              <div
                className={cn(
                  "flex min-w-0 items-center gap-1.5 rounded-lg border-[1.5px] border-dashed bg-background px-2.5 py-1.5",
                  c.st === "expiring" ? "border-warn/50" : "border-border",
                )}
              >
                <code
                  className={cn(
                    "min-w-0 flex-1 truncate font-mono text-[0.9375rem] font-medium tracking-wider",
                    c.st === "used" && "line-through",
                  )}
                  dir="ltr"
                >
                  {c.code}
                </code>
                <CopyButton copyLabel={`Copy ${c.code}`} onClick={fn()} />
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-2xs">
                <span className={cn("tabular-nums", c.st === "expiring" ? "text-warn" : "text-muted-foreground")}>
                  {c.st === "used" ? "Used" : c.left === 0 ? "Expires today" : `Until ${c.exp}`}
                </span>
                <ActorTag actor={c.src} size="sm" className="ms-auto" />
              </div>
              {c.srcText && <p className="text-2xs text-muted-foreground">Found {c.srcText}</p>}
            </li>
          ))}
        </ul>
      )}
      <Actions>
        <Button onClick={fn()}>
          <Plus aria-hidden />
          Add a code
        </Button>
        <Button variant="agent" onClick={fn()} disabled={!current || current.st === "used"}>
          <Bot aria-hidden />
          Use at checkout
        </Button>
        <span className="min-w-0 text-xs text-muted-foreground">The agent enters the selected code in the app</span>
      </Actions>
    </Pane>
  )
}

function Steps({ steps, step }: { steps: readonly string[]; step: number }) {
  return (
    <ol aria-label="Delivery progress" className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-2">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === step ? "step" : undefined} className="grid min-w-0 gap-1.5">
          <span
            aria-hidden
            className={cn(
              "h-1.5 rounded-full",
              i < step ? "bg-ok" : i === step ? "bg-agent animate-live-pulse" : "bg-muted",
            )}
          />
          <span
            className={cn(
              "min-w-0 truncate text-xs",
              i <= step ? "text-foreground" : "text-muted-foreground",
              i === step && "font-semibold",
            )}
          >
            {s}
            {i < step && <span className="sr-only">, done</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

const itemColumns: readonly DataTableColumn<Order["items"][number]>[] = [
  { id: "name", header: "Item", cell: (r) => <span className="block truncate">{r.name}</span> },
  { id: "qty", header: "Qty", cell: (r) => <span className="text-muted-foreground tabular-nums">{r.qty}</span> },
  { id: "price", header: "Price", align: "end", cell: (r) => <span className="tabular-nums">{r.price}</span> },
]

type Charge = readonly [string, string, string]

const chargeColumns: readonly DataTableColumn<Charge>[] = [
  { id: "what", header: "What", cell: (r) => r[0] },
  { id: "date", header: "Date", cell: (r) => <span className="text-muted-foreground tabular-nums">{r[1]}</span> },
  { id: "amount", header: "Amount", align: "end", cell: (r) => <span className="tabular-nums">{r[2]}</span> },
]

function OrderDetail({ order }: { order: Order }) {
  return (
    <Pane>
      <DetailHead
        app={order.store}
        title={order.title}
        sub={`${apps[order.store].name} · ${order.no} · delivered by ${apps[order.app].name}`}
      />
      <Steps steps={order.steps} step={order.step} />
      <Stat label={order.locker ? "Waiting for you" : "Arrives"}>
        <b className="text-lg font-semibold">{order.when}</b>
        <span className="text-sm text-muted-foreground">{order.whenSub}</span>
      </Stat>
      {order.locker && (
        <Panel className="flex min-w-0 flex-wrap items-start gap-4">
          <WidgetCode
            kind="qr"
            modules={sampleMatrix(21, 14)}
            label={`Locker ${order.locker.n} code`}
            className="w-28"
          />
          <div className="grid min-w-0 flex-1 gap-1.5">
            <b className="font-semibold">Locker {order.locker.n}</b>
            <span className="text-sm text-muted-foreground">Show this at the locker, or enter the code.</span>
            <span className="flex min-w-0 items-center gap-2">
              <span className="font-mono">
                <span aria-hidden>•••• ••</span>
                <span className="sr-only">Code hidden</span>
              </span>
              <Button size="sm" variant="ghost" onClick={fn()}>
                Reveal
              </Button>
            </span>
            <span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
              Code kept in Passwords as <code className="font-mono">{order.locker.slug}</code>
            </span>
            <Meter value={3 - order.locker.days} max={3} label="Pick-up window used" tone="warn" />
            <span className="text-xs text-warn">{order.locker.days} days left, then it goes back</span>
          </div>
        </Panel>
      )}
      <SectionHead title="Items">
        <span className="text-sm tabular-nums">{order.total}</span>
      </SectionHead>
      <DataTable label="Items" layout="table" rows={order.items} getRowId={(r) => r.id} columns={itemColumns} />
      <Actions>
        <Button variant="primary" onClick={fn()}>
          <Box aria-hidden />
          Track in app
        </Button>
        {order.step < 3 && (
          <Button onClick={fn()}>
            <CalendarPlus aria-hidden />
            Change delivery
          </Button>
        )}
        <Button onClick={fn()}>
          <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
          Start a return
        </Button>
      </Actions>
      <Source by="Built-in agent" text="read this from a Parcelo notification · 14:00" />
    </Pane>
  )
}

function TicketLogo({ ticket }: { ticket: EventTicket }) {
  const Icon = ticket.icon
  return <Icon />
}

function TicketCode({ ticket }: { ticket: EventTicket }) {
  return (
    <WidgetCode
      kind="qr"
      modules={sampleMatrix(21, ticket.id.length + ticket.time.length)}
      label="Entry code"
      className="size-27.5 flex-none rounded-xl"
    />
  )
}

const ticketParts: Record<string, { logo: ReactNode; code: ReactNode }> = Object.fromEntries(
  tickets.map((t) => [t.id, { logo: <TicketLogo ticket={t} />, code: <TicketCode ticket={t} /> }]),
)

const appFill: Record<AppColor, string> = {
  green: "bg-app-green",
  amber: "bg-app-amber",
  blue: "bg-app-blue",
  yellow: "bg-app-yellow",
  violet: "bg-app-violet",
  teal: "bg-app-teal",
  orange: "bg-app-orange",
  slate: "bg-app-slate",
  pink: "bg-app-pink",
  red: "bg-app-red",
  sky: "bg-app-sky",
  emerald: "bg-app-emerald",
  indigo: "bg-app-indigo",
  purple: "bg-app-purple",
  gold: "bg-app-gold",
  charcoal: "bg-app-charcoal",
  brown: "bg-app-brown",
}

const appText = (color: AppColor) => (appInk(color) === "dark" ? "text-app-ink-dark" : "text-app-ink")

function Notch({ side, className }: { side: "start" | "end"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute size-4.5 -translate-y-1/2 rounded-full bg-background",
        side === "start" ? "-start-2.25" : "-end-2.25",
        className,
      )}
    />
  )
}

function TicketDetail({ ticket }: { ticket: EventTicket }) {
  const parts = ticketParts[ticket.id]
  const color = apps[ticket.app].color
  return (
    <Pane>
      <div className="mx-auto grid w-full max-w-105 min-w-0 rounded-3xl shadow-pass">
        <div
          className={cn(
            "grid min-w-0 gap-1.5 rounded-t-3xl bg-linear-160 from-paper/10 to-stage/20 px-4.5 py-4",
            appFill[color],
            appText(color),
          )}
        >
          <div className="flex min-w-0 items-center gap-1.5 text-xs opacity-90 [&_svg]:size-4 [&_svg]:shrink-0">
            {parts?.logo}
            <span className="min-w-0 truncate">{apps[ticket.app].name}</span>
            <span className="ms-auto shrink-0">{ticket.date}</span>
          </div>
          <b className="mt-1.5 text-[2rem] leading-tight font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]">
            {ticket.big}
          </b>
          <span className="text-[0.78125rem] opacity-90 [overflow-wrap:anywhere]" dir="auto">
            {ticket.title} · {ticket.sub}
          </span>
          <dl className="mt-2.5 grid min-w-0 grid-cols-4 gap-2">
            {[["Time", ticket.time] as const, ...ticket.fields].map(([k, v]) => (
              <div key={k} className="grid min-w-0">
                <dt className="truncate text-[0.65625rem] tracking-wide uppercase opacity-75">{k}</dt>
                <dd className="truncate text-[0.9375rem] font-semibold tabular-nums" title={v}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div aria-hidden className="relative h-4.5 bg-surface">
          <Notch side="start" className="top-1/2" />
          <Notch side="end" className="top-1/2" />
          <span className="absolute inset-x-3.5 top-1/2 border-t-2 border-dashed border-border" />
        </div>
        <div className="grid min-w-0 justify-items-center gap-1.5 rounded-b-3xl bg-surface px-4.5 pt-2 pb-4.5">
          {parts?.code}
          <span className="text-label text-muted-foreground">Scan at the entrance</span>
        </div>
      </div>
      <Actions>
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
      </Actions>
      <Source by="Claude via MCP" text="found this in an email and checked it in the app" />
    </Pane>
  )
}

function Banner({ tone, icon, title, children }: { tone: Tone; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-start gap-3 rounded-xl p-3.5 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
        softTone[tone],
      )}
    >
      {icon}
      <div className="grid min-w-0 gap-1 text-foreground">
        <b className="font-semibold">{title}</b>
        {children}
      </div>
    </div>
  )
}

function SubDetail({ sub }: { sub: Subscription }) {
  const charges: readonly Charge[] = sub.trial
    ? [["Trial started", "Nov 22", "€0.00"]]
    : [
        ["Charged", "Nov 12", eur(sub.price)],
        ["Charged", "Oct 12", eur(sub.price)],
        ["Charged", "Sep 12", eur(sub.price)],
      ]
  const cycle = sub.per === "year" ? 365 : 30
  return (
    <Pane>
      <DetailHead app={sub.app} title={sub.name} sub={sub.used} />
      {sub.trial && (
        <Banner tone="danger" icon={alertIcon} title={`Free trial ends ${sub.next}`}>
          <p className="text-sm text-muted-foreground">
            After that it costs {eur(sub.price)} a month. The agent can cancel it in the app; you approve the last step.
          </p>
          <Actions>
            <Button size="sm" variant="danger" onClick={fn()}>
              Cancel the trial
            </Button>
            <Button size="sm" onClick={fn()}>
              Keep it
            </Button>
          </Actions>
        </Banner>
      )}
      {sub.idle && (
        <Banner tone="neutral" icon={clockIcon} title={`Not used for ${sub.idle} days`}>
          <p className="text-sm text-muted-foreground">That's {eur(sub.price * 1.4)} spent since you last opened it.</p>
        </Banner>
      )}
      <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(11rem,100%),1fr))] gap-3">
        <Stat label="Price">
          <b className="text-lg font-semibold tabular-nums">{eur(sub.price)}</b>
          <span className="text-xs text-muted-foreground">a {sub.per}</span>
        </Stat>
        <Stat label="Next charge">
          <b className="truncate font-semibold">{sub.next}</b>
          <span className="text-xs text-muted-foreground tabular-nums">in {sub.left} days</span>
          <Meter value={cycle - Math.min(cycle, sub.left)} max={cycle} label="Billing period passed" className="mt-1" />
        </Stat>
        <Stat label="This year">
          <b className="text-lg font-semibold tabular-nums">
            {eur(sub.per === "year" ? sub.price : sub.trial ? 0 : sub.price * 11)}
          </b>
          <span className="text-xs text-muted-foreground">{sub.trial ? "nothing yet" : "11 charges"}</span>
        </Stat>
      </div>
      <SectionHead title="Charges" />
      <DataTable label="Charges" layout="table" rows={charges} getRowId={(r) => r[1]} columns={chargeColumns} />
      <Actions>
        <Button onClick={fn()}>
          <Smartphone aria-hidden />
          Manage in app
        </Button>
        {!sub.trial && (
          <Button variant="danger-ghost" onClick={fn()}>
            Cancel subscription
          </Button>
        )}
      </Actions>
      <Source by="Built-in agent" text="reads charges from Bankly and the store's billing page" />
    </Pane>
  )
}

function ReceiptDetail({ receipt }: { receipt: StoreReceipt }) {
  return (
    <Pane className="md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-start">
      <div className="grid min-w-0">
        <div className="grid min-w-0 gap-2.5 bg-paper px-4.5 pt-4.5 pb-4 text-paper-foreground">
          <div className="flex min-w-0 items-center justify-center gap-2 text-sm">
            <AppMark app={receipt.app} size="sm" />
            <b className="min-w-0 truncate font-bold" title={receipt.store}>
              {receipt.store}
            </b>
          </div>
          <div className="flex min-w-0 justify-between gap-2 border-b border-dashed border-paper-foreground/20 pb-2 font-mono text-2xs text-paper-foreground/70">
            <span>{receipt.date}, 2026</span>
            <span className="truncate">#{receipt.no}</span>
          </div>
          <div className="grid min-w-0 gap-1 font-mono text-xs">
            {receipt.lines.map(([name, price]) => (
              <span key={name} className="flex min-w-0 justify-between gap-2.5">
                <span className="min-w-0 truncate" title={name}>
                  {name}
                </span>
                <span className="tabular-nums">{price}</span>
              </span>
            ))}
          </div>
          <div className="flex min-w-0 justify-between gap-3 border-t border-dashed border-paper-foreground/20 pt-2 font-mono text-base font-medium">
            <span>TOTAL</span>
            <span className="tabular-nums">{receipt.total}</span>
          </div>
          <WidgetCode
            kind="barcode"
            bars={sampleBars(51, receipt.no.length * 13)}
            label="Receipt barcode"
            className="bg-transparent p-0 [&_svg]:h-9"
          />
        </div>
        <span
          aria-hidden
          className="block h-2 bg-[conic-gradient(from_135deg_at_50%_0,var(--color-paper)_90deg,transparent_0)] bg-[length:0.875rem_0.5rem] bg-repeat-x"
        />
      </div>
      <div className="grid min-w-0 content-start gap-3">
        {receipt.ret && (
          <Stat label="Return window">
            <b className="text-lg font-semibold tabular-nums">{receipt.ret[0]} days left</b>
            <Meter
              value={receipt.ret[0]}
              max={receipt.ret[1]}
              label="Return window left"
              tone={receipt.ret[0] < 10 ? "warn" : "ok"}
              className="mt-1"
            />
            <span className="text-xs text-muted-foreground">of {receipt.ret[1]} days</span>
          </Stat>
        )}
        {receipt.warranty && (
          <Stat label="Warranty">
            <b className="font-semibold">2 years</b>
            <span className="text-xs text-muted-foreground">{receipt.warranty}</span>
          </Stat>
        )}
        <Actions>
          {receipt.ret && (
            <Button variant="primary" onClick={fn()}>
              <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
              Start a return
            </Button>
          )}
          <Button onClick={fn()}>
            <Download aria-hidden />
            Download PDF
          </Button>
        </Actions>
        <Source by="Built-in agent" text={`saved this from the ${receipt.store.split(" ·")[0] ?? receipt.store} app`} />
      </div>
    </Pane>
  )
}

function GiftDetail({ gift }: { gift: GiftCard }) {
  return (
    <Pane>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <WalletFace
          name={gift.name}
          subtitle={gift.no}
          color={apps[gift.app].color}
          logo={giftIcon}
          balance={eur(gift.left)}
          unit={`left of ${eur(gift.of)}`}
        >
          <Meter value={gift.left} max={gift.of} label="Balance left" tone="ok" className="mt-2 bg-current/20" />
        </WalletFace>
        <div className="grid min-w-0 content-start gap-3">
          <KeyValueGrid
            items={[
              { label: "Valid until", value: gift.exp },
              {
                label: "PIN",
                value: gift.slug ? (
                  <span>
                    Kept in Passwords as <code className="font-mono">{gift.slug}</code>
                  </span>
                ) : (
                  "—"
                ),
              },
            ]}
          />
          <Actions>
            <Button onClick={fn()}>
              <RefreshCw aria-hidden />
              Check balance
            </Button>
            <Button onClick={fn()}>
              <Globe aria-hidden />
              Use online
            </Button>
          </Actions>
        </div>
      </div>
      <Source by="Claude via MCP" text="added this from an email" />
    </Pane>
  )
}

const passLogos: Record<Pass["kind"], ReactNode> = { parking: <Car />, gym: <Heart />, transit: <TrainFront /> }

function PassDetail({ pass }: { pass: Pass }) {
  return (
    <Pane>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <WalletFace
          name={pass.name}
          subtitle={apps[pass.app].name}
          color={apps[pass.app].color}
          logo={passLogos[pass.kind]}
        >
          <div className="grid min-w-0 gap-1.5">
            <b className="text-3xl font-semibold tabular-nums">{pass.bal}</b>
            <span>{pass.sub}</span>
            {pass.pct !== undefined && (
              <Meter value={pass.pct} label={`${pass.name} used`} tone="warn" className="bg-current/20" />
            )}
          </div>
        </WalletFace>
        <div className="grid min-w-0 content-start gap-3">
          <KeyValueGrid items={pass.detail.map(([label, value]) => ({ label, value }))} />
          <Actions>
            {pass.kind === "parking" ? (
              <>
                <Button variant="primary" onClick={fn()}>
                  <Plus aria-hidden />
                  Extend 1 hour
                </Button>
                <Button variant="danger-ghost" onClick={fn()}>
                  Stop parking
                </Button>
              </>
            ) : pass.kind === "gym" ? (
              <Button variant="primary" onClick={fn()}>
                <Eye aria-hidden />
                Show entry code
              </Button>
            ) : (
              <Button variant="primary" onClick={fn()}>
                <Plus aria-hidden />
                Top up
              </Button>
            )}
          </Actions>
        </div>
      </div>
      <Source by="Built-in agent" text="checks this every hour" />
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

function itemRows(kind: Exclude<Kind, "cards">): readonly ItemRow[] {
  switch (kind) {
    case "orders":
      return orders.map((o) => ({
        id: o.id,
        icon: <AppMark app={o.store} size="sm" />,
        label: o.title,
        description: `${o.steps[o.step] ?? ""} · ${o.when}`,
        badge: o.locker ? <Tag tone="warn">Locker</Tag> : o.step === 3 ? <Tag tone="agent">Today</Tag> : undefined,
      }))
    case "tickets":
      return tickets.map((t) => {
        const Icon = t.icon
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
      return subs.map((s) => ({
        id: s.id,
        icon: <AppMark app={s.app} size="sm" />,
        label: s.name,
        description: `${eur(s.price)} a ${s.per} · next ${s.next}`,
        badge: s.trial ? <Tag tone="danger">Trial</Tag> : s.idle ? <Tag tone="warn">Unused</Tag> : undefined,
      }))
    case "receipts":
      return receipts.map((r) => ({
        id: r.id,
        icon: <AppMark app={r.app} size="sm" />,
        label: r.store,
        description: `${r.date} · ${r.total}`,
        badge: r.ret ? <Tag tone={r.ret[0] < 10 ? "warn" : "neutral"}>{`${r.ret[0]} d to return`}</Tag> : undefined,
      }))
    case "gifts":
      return gifts.map((g) => ({
        id: g.id,
        icon: <AppMark app={g.app} size="sm" />,
        label: g.name,
        description: `${eur(g.left)} of ${eur(g.of)} · until ${g.exp}`,
        badge: g.soon ? <Tag tone="warn">Soon</Tag> : undefined,
      }))
    case "passes":
      return passes.map((p) => ({
        id: p.id,
        icon: <AppMark app={p.app} size="sm" />,
        label: p.name,
        description: `${p.bal} ${p.sub}`,
        badge: p.live ? (
          <Pill tone="agent" live>
            Live
          </Pill>
        ) : undefined,
      }))
    default:
      return codes.map((c) => ({
        id: c.code,
        icon: <AppMark app={c.app} size="sm" />,
        label: c.code,
        description: c.what,
        badge: c.st === "expiring" ? <Tag tone="warn">Today</Tag> : c.st === "used" ? <Tag>Used</Tag> : undefined,
      }))
  }
}

type Selection = Record<Exclude<Kind, "cards">, string>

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
  card: LoyaltyCard
  runs: Record<string, OfferRun>
  onActivate: (ids: string[]) => void
  onSelect: (id: string) => void
}) {
  switch (kind) {
    case "cards":
      return <CardMain key={card.id} card={card} runs={runs} onActivate={onActivate} />
    case "codes":
      return <CodesMain selected={item.codes} onSelect={onSelect} />
    case "orders":
      return <OrderDetail order={orders.find((o) => o.id === item.orders) ?? (orders[0] as Order)} />
    case "tickets":
      return <TicketDetail ticket={tickets.find((t) => t.id === item.tickets) ?? (tickets[0] as EventTicket)} />
    case "subs":
      return <SubDetail sub={subs.find((s) => s.id === item.subs) ?? (subs[0] as Subscription)} />
    case "receipts":
      return <ReceiptDetail receipt={receipts.find((r) => r.id === item.receipts) ?? (receipts[0] as StoreReceipt)} />
    case "gifts":
      return <GiftDetail gift={gifts.find((g) => g.id === item.gifts) ?? (gifts[0] as GiftCard)} />
    default:
      return <PassDetail pass={passes.find((p) => p.id === item.passes) ?? (passes[0] as Pass)} />
  }
}

function cardOf(id: CardId): LoyaltyCard {
  const found = cards.find((c) => c.id === id)
  if (!found) throw new Error(`unknown card ${id}`)
  return found
}

interface WalletPageProps {
  initialKind?: Kind
  initialCard?: CardId
  initialItem?: Partial<Selection>
}

const findOffers = (
  <Button variant="agent" onClick={fn()}>
    <Bot aria-hidden />
    Find new offers
  </Button>
)

const walletStatus = (
  <span className="tabular-nums">
    {totalItems} items · {needs.length} need action · subscriptions {eur(monthly)} a month
  </span>
)

const monthlyNote = <span className="text-label text-muted-foreground tabular-nums">{eur(monthly)} a month</span>

const kindRows = kinds.map((k) => {
  const Icon = k.icon
  return { ...k, iconNode: <Icon /> }
})

function WalletPage({ initialKind = "cards", initialCard = "G", initialItem }: WalletPageProps) {
  const [kind, setKind] = useState<Kind>(initialKind)
  const [cardId, setCardId] = useState<CardId>(initialCard)
  const [item, setItem] = useState<Selection>({ ...initialSelection, ...initialItem })
  const [runs, setRuns] = useState<Record<string, OfferRun>>({})
  const card = cardOf(cardId)
  const open = (k: Kind, id?: string) => {
    setKind(k)
    if (!id) return
    if (k === "cards") setCardId(id as CardId)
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
                {kindRows.map((k) => (
                  <SourceListItem
                    key={k.id}
                    icon={k.iconNode}
                    label={k.label}
                    selected={k.id === kind}
                    count={k.count}
                    countLabel={`${k.count} ${k.label.toLowerCase()}`}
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
  args: { initialCard: "P" },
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
