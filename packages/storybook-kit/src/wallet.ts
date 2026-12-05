import type {
  ActorKind,
  AppColor,
  LoyaltyCard,
  Offer,
  OrderItem,
  PromoCode,
  ReceiptLine,
  StepTrackStep,
  SubscriptionPeriod,
  TicketField,
} from "@popcan/ui"

export type SampleWalletArt = "star" | "cup" | "flame" | "gift" | "receipt" | "book" | "percent"

export interface SampleWalletCard extends LoyaltyCard {
  appName: string
  trend: readonly number[]
  progress?: number
  progressTitle?: string
  progressHint?: string
  expiring?: string
  updated: string
  by: string
  byActor: ActorKind
  device: string
}

export const sampleWalletCards: readonly SampleWalletCard[] = [
  {
    id: "greenleaf",
    name: "Greenleaf Market",
    appName: "Greenleaf Market",
    color: "green",
    kind: "Points",
    tier: "Gold",
    balance: "18,450",
    unit: "pts",
    note: "≈ €184",
    number: "GL 4400 1234 5678",
    trend: [12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45],
    progress: 74,
    progressTitle: "Gold",
    progressHint: "Platinum at 25,000",
    expiring: "1,200 pts expire Dec 31",
    updated: "14:03",
    by: "Built-in agent",
    byActor: "agent",
    device: "Phone 6.1″",
  },
  {
    id: "bean",
    name: "Bean & Co",
    appName: "Bean & Co",
    color: "brown",
    kind: "Stamps",
    balance: "7",
    unit: "of 10",
    stamps: { have: 7, of: 10 },
    number: "BC-0042-7731",
    trend: [2, 3, 3, 4, 5, 5, 6, 7],
    progress: 70,
    progressTitle: "Free coffee",
    progressHint: "3 stamps to go",
    updated: "Yesterday",
    by: "Claude via MCP",
    byActor: "mcp",
    device: "Daily",
  },
  {
    id: "bankly",
    name: "Bankly",
    appName: "Bankly",
    color: "teal",
    kind: "Cashback",
    balance: "€12.30",
    note: "paid out on the 1st",
    number: "•••• 4821",
    trend: [3, 4.2, 5, 6.8, 8, 9.1, 10.4, 12.3],
    updated: "08:00",
    by: "Built-in agent",
    byActor: "agent",
    device: "Daily",
  },
  {
    id: "parcelo",
    name: "Parcelo",
    appName: "Parcelo",
    color: "amber",
    kind: "Credit",
    balance: "€4.20",
    note: "for deliveries",
    number: "PC 77 0193",
    trend: [0, 0, 2, 2, 4.2, 4.2],
    updated: "Dec 2",
    by: "Built-in agent",
    byActor: "agent",
    device: "Daily",
  },
]

export type SampleOffer = Omit<Offer, "icon" | "modules"> & { art: SampleWalletArt }

export const sampleWalletOffers: Readonly<Record<string, readonly SampleOffer[]>> = {
  greenleaf: [
    {
      id: "o1",
      kind: "activate",
      state: "done",
      title: "Double points on dairy",
      badge: "×2 pts",
      text: "Milk, yoghurt and cheese earn double points.",
      details:
        "Every dairy product earns double points when you pay with your Greenleaf card. Points arrive within a day.",
      until: "Until Sunday",
      art: "star",
      tone: "primary",
      terms: ["Up to 400 extra points a week", "Online orders count too"],
      source: "agent",
      sourceDetail: "Offers tab · 08:00",
    },
    {
      id: "o3",
      kind: "activate",
      state: "todo",
      title: "Free coffee over €15",
      badge: "Free",
      text: "Spend €15 and get a coffee from the café corner.",
      details: "Activate once, then any shop over €15 gives you a coffee voucher on the receipt.",
      until: "No end date",
      art: "cup",
      tone: "warn",
      terms: ["One coffee a day", "Not with other café offers"],
      source: "agent",
      sourceDetail: "Offers tab · 08:00",
    },
    {
      id: "o4",
      kind: "activate",
      state: "todo",
      title: "Weekend barbecue bundle",
      badge: "+300 pts",
      text: "Sausages, buns and charcoal together.",
      details: "Buy any three items from the barbecue shelf at the weekend and earn 300 extra points.",
      until: "Sat–Sun",
      art: "flame",
      tone: "danger",
      terms: ["Three different items", "Points arrive on Monday"],
      source: "agent",
      sourceDetail: "Offers tab · 08:00",
    },
    {
      id: "o2",
      kind: "code",
      state: "todo",
      title: "−20% on fresh bread",
      badge: "−20%",
      text: "Enter the code at checkout or show it at the till.",
      details:
        "Twenty per cent off all bread from the bakery counter. Online, enter the code at checkout; in the shop, show the QR.",
      code: "BREAD20",
      until: "Until Dec 8",
      art: "gift",
      tone: "warn",
      terms: ["Bakery counter only", "Once per customer"],
      source: "mcp",
      sourceDetail: "From a newsletter in Mail",
    },
    {
      id: "o8",
      kind: "coupon",
      state: "todo",
      title: "€5 off over €40",
      badge: "€5",
      text: "Show this coupon at the till. No activation needed.",
      details: "A paper-style coupon: the cashier scans the code before you pay.",
      until: "Until Dec 15",
      art: "receipt",
      tone: "ok",
      terms: ["Shop only, not online", "Not on tobacco or gift cards"],
      source: "agent",
      sourceDetail: "Coupons tab · yesterday",
    },
    {
      id: "o9",
      kind: "info",
      state: "info",
      title: "Christmas catalogue is out",
      badge: "New",
      text: "Prices for the holidays and pre-orders for turkey.",
      details: "Nothing to activate. The agent saved the catalogue so you can browse it and add items to Shopping.",
      until: "Dec 1–24",
      art: "book",
      tone: "danger",
      source: "agent",
      sourceDetail: "Home screen of the app",
    },
    {
      id: "o5",
      kind: "activate",
      state: "later",
      title: "Birthday bonus",
      badge: "+500 pts",
      text: "Appears in your birthday month.",
      details: "The app unlocks it in March. The agent will activate it then.",
      until: "In March",
      art: "gift",
      tone: "agent",
      source: "agent",
      sourceDetail: "Offers tab",
    },
  ],
  bean: [
    {
      id: "o6",
      kind: "activate",
      state: "todo",
      title: "Double stamp before 10:00",
      badge: "×2",
      text: "Weekdays",
      details: "Two stamps for every drink bought before ten on weekdays.",
      until: "Weekdays",
      art: "cup",
      tone: "warn",
      source: "agent",
      sourceDetail: "Rewards tab",
    },
  ],
  bankly: [
    {
      id: "o7",
      kind: "activate",
      state: "todo",
      title: "5% back at Greenleaf",
      badge: "5%",
      text: "Activate every month",
      details: "Cashback on card payments at Greenleaf, up to €10 a month.",
      until: "December",
      art: "percent",
      tone: "primary",
      terms: ["Up to €10 a month"],
      source: "agent",
      sourceDetail: "Offers in Bankly",
    },
  ],
  parcelo: [],
}

export interface SampleCardHistoryRow {
  id: string
  kind: string
  what: string
  amount: string
  when: string
  spent?: boolean
}

export const sampleWalletHistory: Readonly<Record<string, readonly SampleCardHistoryRow[]>> = {
  greenleaf: [
    { id: "h1", kind: "Earned", what: "Weekly shop · Main St", amount: "+1,120", when: "Dec 3" },
    { id: "h2", kind: "Promo", what: "Double points on dairy", amount: "+200", when: "Today" },
    { id: "h3", kind: "Spent", what: "Coffee voucher", amount: "−500", when: "Nov 29", spent: true },
    { id: "h4", kind: "Earned", what: "Online order", amount: "+340", when: "Nov 26" },
  ],
  bean: [{ id: "h5", kind: "Stamp", what: "Flat white", amount: "+1", when: "Yesterday" }],
  bankly: [{ id: "h6", kind: "Cashback", what: "Greenleaf Market", amount: "+€2.10", when: "Dec 3" }],
  parcelo: [{ id: "h7", kind: "Credit", what: "Late delivery refund", amount: "+€2.20", when: "Dec 2" }],
}

export const samplePromoCodes: readonly PromoCode[] = [
  {
    code: "BREAD20",
    what: "−20% on fresh bread",
    appName: "Greenleaf Market",
    color: "green",
    until: "Sun",
    daysLeft: 3,
    state: "active",
    source: "agent",
    found: "from a push notification",
  },
  {
    code: "WELCOME-5",
    what: "€5 off the next delivery",
    appName: "Parcelo",
    color: "amber",
    until: "Dec 31",
    daysLeft: 27,
    state: "active",
    source: "agent",
    found: "from an email",
  },
  {
    code: "BEAN2FOR1",
    what: "Two coffees for one",
    appName: "Bean & Co",
    color: "brown",
    until: "Today",
    daysLeft: 0,
    state: "expiring",
    source: "mcp",
    found: "from the app's Offers tab",
  },
  {
    code: "SPRING24",
    what: "€3 off over €30",
    appName: "Greenleaf Market",
    color: "green",
    until: "Mar 31",
    daysLeft: 117,
    state: "active",
    source: "you",
  },
  {
    code: "FREESHIP",
    what: "Free shipping",
    appName: "Test Shop",
    color: "violet",
    until: "Nov 30",
    state: "used",
    source: "agent",
    found: "from an SMS",
  },
]

export interface SampleOrder {
  id: string
  title: string
  storeName: string
  storeColor: AppColor
  carrier: string
  number: string
  subtitle: string
  steps: readonly StepTrackStep[]
  current: number
  eta: string
  etaHint: string
  locker?: { number: string; slug: string; daysLeft: number; days: number }
  items: readonly OrderItem[]
  total: string
}

export const sampleOrders: readonly SampleOrder[] = [
  {
    id: "or1",
    title: "Greenleaf online order",
    storeName: "Greenleaf Market",
    storeColor: "green",
    carrier: "Parcelo",
    number: "EX-2041",
    subtitle: "Greenleaf Market · EX-2041 · delivered by Parcelo",
    steps: [
      { id: "ordered", label: "Ordered" },
      { id: "shipped", label: "Shipped" },
      { id: "depot", label: "At depot" },
      { id: "out", label: "Out for delivery" },
      { id: "done", label: "Delivered" },
    ],
    current: 3,
    eta: "Today 16:00–18:00",
    etaHint: "Courier is 6 stops away",
    items: [
      { id: "i1", name: "Oat milk 1 L", qty: "×4", price: "€5.16" },
      { id: "i2", name: "Rye bread", qty: "×1", price: "€2.40" },
      { id: "i3", name: "Coffee beans 500 g", qty: "×1", price: "€7.49" },
    ],
    total: "€15.05",
  },
  {
    id: "or2",
    title: "Phone case",
    storeName: "Test Shop",
    storeColor: "violet",
    carrier: "Parcelo",
    number: "EX-1988",
    subtitle: "Test Shop · EX-1988 · delivered by Parcelo",
    steps: [
      { id: "ordered", label: "Ordered" },
      { id: "shipped", label: "Shipped" },
      { id: "depot", label: "At depot" },
      { id: "locker", label: "In locker" },
      { id: "picked", label: "Picked up" },
    ],
    current: 3,
    eta: "Pick up by Sat 6 Dec",
    etaHint: "Locker 14 · Main St station",
    locker: { number: "14", slug: "parcelo-locker-1988", daysLeft: 2, days: 3 },
    items: [{ id: "i4", name: "Phone case, clear", qty: "×1", price: "€12.90" }],
    total: "€12.90",
  },
  {
    id: "or3",
    title: "Wireless earbuds",
    storeName: "Test Shop",
    storeColor: "violet",
    carrier: "Test Shop",
    number: "TS-5512",
    subtitle: "Test Shop · TS-5512 · delivered by Test Shop",
    steps: [
      { id: "ordered", label: "Ordered" },
      { id: "shipped", label: "Shipped" },
      { id: "transit", label: "In transit" },
      { id: "out", label: "Out for delivery" },
      { id: "done", label: "Delivered" },
    ],
    current: 1,
    eta: "Tue 9 Dec",
    etaHint: "Estimated by the shop",
    items: [{ id: "i5", name: "Wireless earbuds", qty: "×1", price: "€59.00" }],
    total: "€59.00",
  },
]

export type SampleTicketArt = "utensils" | "train" | "film" | "plane"

export interface SampleTicket {
  id: string
  appName: string
  color: AppColor
  art: SampleTicketArt
  tone: "ok" | "agent" | "primary"
  title: string
  subtitle: string
  date: string
  time: string
  headline: string
  fields: readonly TicketField[]
  soon?: boolean
}

export const sampleTickets: readonly SampleTicket[] = [
  {
    id: "tk1",
    appName: "Café Example",
    color: "orange",
    art: "utensils",
    tone: "ok",
    title: "Café Example",
    subtitle: "Table for 2",
    date: "Today",
    time: "19:00",
    headline: "19:00",
    fields: [
      { label: "Guests", value: "2" },
      { label: "Table", value: "Window" },
      { label: "Booking", value: "CX-55" },
    ],
    soon: true,
  },
  {
    id: "tk2",
    appName: "RailGo",
    color: "emerald",
    art: "train",
    tone: "ok",
    title: "Testville → Example City",
    subtitle: "EXR 412",
    date: "Fri 5 Dec",
    time: "07:42",
    headline: "TSV → EXC",
    fields: [
      { label: "Car", value: "6" },
      { label: "Seat", value: "41" },
      { label: "Platform", value: "3" },
    ],
  },
  {
    id: "tk3",
    appName: "CineMax",
    color: "purple",
    art: "film",
    tone: "agent",
    title: "The Long Example",
    subtitle: "CineMax Central",
    date: "Sat 6 Dec",
    time: "20:30",
    headline: "Hall 2",
    fields: [
      { label: "Row", value: "F" },
      { label: "Seats", value: "7–8" },
      { label: "Length", value: "2 h 14 min" },
    ],
  },
  {
    id: "tk4",
    appName: "SkyPort Air",
    color: "indigo",
    art: "plane",
    tone: "primary",
    title: "Testville → Sample Bay",
    subtitle: "SkyPort Air PX 204",
    date: "Sun 21 Dec",
    time: "09:55",
    headline: "TSV → SMB",
    fields: [
      { label: "Boarding", value: "09:10" },
      { label: "Gate", value: "B12" },
      { label: "Seat", value: "14C" },
    ],
  },
]

export interface SampleSubscription {
  id: string
  name: string
  appName: string
  color: AppColor
  price: number
  period: SubscriptionPeriod
  next: string
  daysLeft: number
  trial?: boolean
  idleDays?: number
  usage: string
}

export const sampleSubscriptions: readonly SampleSubscription[] = [
  {
    id: "s1",
    name: "CloudNotes Pro",
    appName: "CloudNotes",
    color: "sky",
    price: 4.99,
    period: "month",
    next: "Sat 6 Dec",
    daysLeft: 2,
    trial: true,
    usage: "Used yesterday",
  },
  {
    id: "s2",
    name: "StreamBox Standard",
    appName: "StreamBox",
    color: "red",
    price: 9.99,
    period: "month",
    next: "Fri 12 Dec",
    daysLeft: 8,
    usage: "Used 3 days ago",
  },
  {
    id: "s3",
    name: "Newsly Digital",
    appName: "Newsly",
    color: "charcoal",
    price: 6,
    period: "month",
    next: "Mon 15 Dec",
    daysLeft: 11,
    idleDays: 41,
    usage: "Not opened for 41 days",
  },
  {
    id: "s4",
    name: "FitTrail Pro",
    appName: "FitTrail",
    color: "pink",
    price: 29.99,
    period: "year",
    next: "Mar 3, 2027",
    daysLeft: 89,
    usage: "Used today",
  },
]

export interface SampleReceipt {
  id: string
  store: string
  appName: string
  color: AppColor
  date: string
  total: string
  lines: readonly ReceiptLine[]
  returnWindow?: { daysLeft: number; days: number }
  warranty?: { value: string; until: string }
  number: string
  sourceText: string
}

export const sampleReceipts: readonly SampleReceipt[] = [
  {
    id: "rc1",
    store: "Test Shop",
    appName: "Test Shop",
    color: "violet",
    date: "Nov 28, 2026",
    total: "€59.00",
    lines: [{ id: "l1", name: "Wireless earbuds", price: "59.00" }],
    returnWindow: { daysLeft: 8, days: 14 },
    warranty: { value: "2 years", until: "Until Nov 28, 2028" },
    number: "TS-5512",
    sourceText: "saved this from the Test Shop app",
  },
  {
    id: "rc2",
    store: "Greenleaf Market · Main St",
    appName: "Greenleaf Market",
    color: "green",
    date: "Dec 3, 2026",
    total: "€42.10",
    lines: [
      { id: "l1", name: "Oat milk 1 L ×4", price: "5.16" },
      { id: "l2", name: "Rye bread", price: "2.40" },
      { id: "l3", name: "Apples 1 kg", price: "2.69" },
      { id: "l4", name: "Coffee beans", price: "7.49" },
      { id: "l5", name: "Detergent", price: "11.90" },
      { id: "l6", name: "Olive oil", price: "12.46" },
    ],
    returnWindow: { daysLeft: 13, days: 14 },
    number: "GL-88412",
    sourceText: "saved this from the Greenleaf Market app",
  },
  {
    id: "rc3",
    store: "Bean & Co",
    appName: "Bean & Co",
    color: "brown",
    date: "Dec 4, 2026",
    total: "€3.40",
    lines: [{ id: "l1", name: "Flat white", price: "3.40" }],
    number: "BC-2210",
    sourceText: "saved this from the Bean & Co app",
  },
]

export interface SampleGiftCard {
  id: string
  name: string
  appName: string
  color: AppColor
  left: number
  of: number
  until: string
  slug?: string
  number: string
  soon?: boolean
}

export const sampleGiftCards: readonly SampleGiftCard[] = [
  {
    id: "g1",
    name: "Bookly gift card",
    appName: "Bookly",
    color: "gold",
    left: 18.5,
    of: 25,
    until: "Jun 30, 2027",
    slug: "bookly-gift-pin",
    number: "BK •••• 8812",
  },
  {
    id: "g2",
    name: "Greenleaf voucher",
    appName: "Greenleaf Market",
    color: "green",
    left: 10,
    of: 10,
    until: "Dec 31",
    number: "GV-1020-77",
    soon: true,
  },
]

export type SamplePassKind = "transit" | "gym" | "parking"

export interface SamplePass {
  id: string
  kind: SamplePassKind
  name: string
  appName: string
  color: AppColor
  value: string
  detail: string
  used?: number
  fields: readonly TicketField[]
  live?: boolean
}

export const samplePasses: readonly SamplePass[] = [
  {
    id: "p1",
    kind: "transit",
    name: "CityMove card",
    appName: "CityMove",
    color: "teal",
    value: "€7.40",
    detail: "12 rides this month",
    fields: [
      { label: "Last ride", value: "Today 08:12 · Line 4" },
      { label: "Auto top-up", value: "Off" },
      { label: "Card", value: "CM 0042 1180" },
    ],
  },
  {
    id: "p2",
    kind: "gym",
    name: "Gym membership",
    appName: "FitTrail",
    color: "pink",
    value: "9 of 12",
    detail: "visits left · until Jan 15",
    used: 25,
    fields: [
      { label: "Club", value: "Example Fitness, Main St" },
      { label: "Last visit", value: "Today 07:30" },
    ],
  },
  {
    id: "p3",
    kind: "parking",
    name: "Parking · Zone B",
    appName: "CityMove",
    color: "teal",
    value: "0:42",
    detail: "ends at 15:02",
    used: 70,
    fields: [
      { label: "Car", value: "EX-123-T" },
      { label: "Rate", value: "€1.80 an hour" },
      { label: "Started", value: "13:02" },
    ],
    live: true,
  },
]
