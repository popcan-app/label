import type {
  ActorKind,
  AppColor,
  CouponTileData,
  LoyaltyCard,
  OfferTileData,
  OrderItem,
  PromoCode,
  PurchaseRowData,
  ReceiptLine,
  ReceiptSheetLine,
  StepTrackStep,
  TicketField,
} from "@popcan/ui"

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

export interface SampleShopOffer extends OfferTileData {
  category: string
}

export const sampleShopCategories = [
  { id: "fruit", name: "Fruit and vegetables", count: 46 },
  { id: "dairy", name: "Dairy and eggs", count: 52 },
  { id: "bread", name: "Bread and bakery", count: 24 },
  { id: "coffee", name: "Coffee and tea", count: 17 },
  { id: "home", name: "Home and cleaning", count: 15 },
] as const

export const sampleShopOffers: readonly SampleShopOffer[] = [
  {
    id: "coffee",
    title: "Ground coffee Oakrow",
    text: "500 g, all roasts",
    mark: "-39%",
    price: "€5.49",
    oldPrice: "€8.99",
    until: "until Jan 4",
    personal: true,
    category: "coffee",
  },
  {
    id: "yoghurt",
    title: "Strawberry yoghurt Meadow",
    text: "4 x 125 g",
    mark: "-40%",
    price: "€1.19",
    oldPrice: "€1.99",
    until: "until Jan 4",
    personal: true,
    category: "dairy",
  },
  {
    id: "gel",
    title: "Laundry gel Brightwell",
    text: "40 washes",
    mark: "-50%",
    price: "€6.99",
    oldPrice: "€13.99",
    until: "until Jan 10",
    category: "home",
  },
  {
    id: "crackers",
    title: "Rye crackers Northmill",
    text: "250 g",
    mark: "-30%",
    price: "€1.39",
    oldPrice: "€1.99",
    until: "until Jan 10",
    category: "bread",
  },
  { id: "pears", title: "Pears", text: "Price for 1 kg", price: "€1.29", until: "until Jan 4", category: "fruit" },
  {
    id: "pasta",
    title: "All pasta Casa Lenta",
    text: "500 g",
    mark: "2 for 1",
    until: "until Jan 10",
    category: "home",
  },
]

export const sampleCoupons: readonly CouponTileData[] = [
  {
    id: "c1",
    title: "Coffee and tea",
    text: "One pack of your choice",
    head: "-50%",
    until: "until Jan 4",
    state: "off",
    color: "teal",
  },
  {
    id: "c2",
    title: "Bread from our bakery",
    text: "Any loaf",
    head: "-30%",
    until: "until Jan 7",
    state: "on",
    color: "slate",
  },
  {
    id: "c3",
    title: "Cheese Meadow",
    text: "Any one pack",
    head: "-50%",
    until: "until Jan 4",
    state: "on",
    color: "green",
  },
  {
    id: "c4",
    title: "Eggs, pack of 10",
    text: "One pack",
    head: "-20%",
    until: "until Jan 7",
    state: "off",
    color: "indigo",
  },
]

export const samplePurchases: readonly (PurchaseRowData & { id: string })[] = [
  {
    id: "p1",
    day: "Dec 30",
    weekday: "Wed",
    title: "Greenleaf Harbour",
    note: "11 items",
    amount: "€18.05",
    saved: "saved €8.40",
  },
  {
    id: "p2",
    day: "Dec 28",
    weekday: "Mon",
    title: "Greenleaf Station",
    note: "4 items",
    amount: "€9.42",
    saved: "saved €1.30",
  },
  {
    id: "p3",
    day: "Dec 23",
    weekday: "Wed",
    title: "Greenleaf Harbour",
    note: "27 items",
    amount: "€64.18",
    saved: "saved €14.85",
  },
  { id: "p4", day: "Dec 21", weekday: "Mon", title: "Greenleaf Mill Lane", note: "6 items", amount: "€12.77" },
]

export const sampleReceiptLines: readonly ReceiptSheetLine[] = [
  { id: "1", title: "Milk Meadow 2.5%, 1 L", note: "2 x €0.99", amount: "€1.98" },
  { id: "2", title: "Rye bread Northmill, 800 g", amount: "€1.49", saved: "saved €0.50" },
  { id: "3", title: "Bananas", note: "1.34 kg x €1.19", amount: "€1.59", saved: "saved €0.40" },
  { id: "4", title: "Ground coffee Oakrow, 500 g", amount: "€5.49", saved: "saved €3.50" },
]

export const longShopNames = {
  german: "Donaudampfschifffahrtsgesellschaftskapitänskaffeemischung mit Haselnussgeschmack, gemahlen",
  lithuanian: "Nebeprisikiškiakopūsteliaujantiems skirtas ekologiškas pilno grūdo avižinis jogurtas su braškėmis",
} as const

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
