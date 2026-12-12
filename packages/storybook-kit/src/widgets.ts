import { many, sampleBars, sampleMatrix, text } from "./sample"

export const sampleWidgetNow = 1_800_000_000_000

const minute = 60_000

export const samplePng =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

function qrRows(size: number, seed: number): string[] {
  return sampleMatrix(size, seed).map((row) => row.map((dark) => (dark ? "1" : "0")).join(""))
}

const trend = [12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45]

export const sampleWalletPasses = {
  loyalty: {
    version: 1,
    id: "pass-greenleaf",
    name: "Greenleaf Market",
    subtitle: "Gold member",
    color: "green",
    balance: "18,450",
    unit: "points",
    number: "GL 4400 1234 5678",
    code: { kind: "barcode", bars: sampleBars(61, 11), label: "Greenleaf card barcode", caption: "GL 4400 1234 5678" },
  },
  stamps: {
    version: 1,
    id: "pass-bean",
    name: "Bean Corner",
    subtitle: "Coffee card",
    color: "brown",
    icon: "gift",
    stamps: { have: 7, of: 10, label: "7 of 10 stamps" },
  },
  gift: {
    version: 1,
    id: "pass-gift",
    name: "Northwind gift card",
    subtitle: "NW-0042",
    color: "indigo",
    icon: "gift",
    balance: "€32.50",
    unit: "left of €50",
    meter: { value: 32.5, max: 50, label: "Balance left", tone: "ok" },
  },
  transit: {
    version: 1,
    id: "pass-transit",
    name: "City transit",
    subtitle: "Monthly zone A",
    tone: "primary",
    icon: "train",
    note: "Valid until Dec 31. Show the code at the gate.",
    code: { kind: "qr", modules: qrRows(25, 4), label: "Transit pass code" },
  },
  long: {
    version: 1,
    id: "pass-long",
    name: text.long,
    subtitle: text.unbroken,
    tone: "agent",
    balance: "1,234,567,890",
    unit: text.long,
    note: text.long,
    number: text.unbroken,
  },
  minimal: { version: 1, id: "pass-min", name: "A" },
  rtl: {
    version: 1,
    id: "pass-rtl",
    name: "متجر الحي",
    subtitle: "بطاقة الولاء",
    color: "teal",
    balance: "١٢٠",
    unit: "نقطة",
    note: "صالحة حتى نهاية الشهر",
  },
} as const satisfies Record<string, object>

export const sampleWidgets = {
  points: {
    version: 1,
    id: "w-points",
    title: "Greenleaf points",
    icon: "star",
    accent: "ok",
    tone: "tint",
    size: "m",
    maker: "Built-in agent",
    updatedAt: sampleWidgetNow - 17 * minute,
    blocks: [
      { type: "stat", value: "18,450", unit: "pts", delta: "+1,200", caption: "this week" },
      { type: "chart", kind: "line", values: trend, label: "Greenleaf points over the last month", bleed: true },
    ],
  },
  card: {
    version: 1,
    id: "w-card",
    title: "Greenleaf card",
    icon: "credit-card",
    accent: "ok",
    size: "m",
    hideHeader: true,
    flush: true,
    blocks: [
      {
        type: "wallet",
        pass: {
          id: "pass-greenleaf",
          name: "Greenleaf Market",
          subtitle: "Gold member",
          color: "green",
          code: {
            kind: "barcode",
            bars: sampleBars(61, 11),
            label: "Greenleaf card barcode",
            caption: "GL 4400 1234 5678",
          },
        },
      },
    ],
  },
  cta: {
    version: 1,
    id: "w-cta",
    title: "Activate a loyalty card",
    icon: "camera",
    accent: "agent",
    tone: "solid",
    hideHeader: true,
    maker: "Claude via MCP",
    blocks: [{ type: "cta", icon: "camera", text: "Scan the QR at the till", label: "Scan", action: "scan-card" }],
  },
  spend: {
    version: 1,
    id: "w-spend",
    title: "Grocery spend",
    icon: "zap",
    size: "l",
    blocks: [
      { type: "stat", value: "€120", caption: "this week · budget €120" },
      {
        type: "chart",
        kind: "bar",
        values: [84, 112, 96, 140, 101, 88, 120],
        labels: ["O20", "O27", "N3", "N10", "N17", "N24", "D1"],
        label: "Grocery spend per week",
      },
    ],
  },
  modelSpend: {
    version: 1,
    id: "w-model-spend",
    title: "AI spend",
    icon: "chart",
    size: "l",
    blocks: [
      { type: "stat", value: "$14.82", caption: "this month" },
      {
        type: "chart",
        kind: "stacked-bar",
        series: [
          { id: "opus", label: "Opus 5.5", tone: "primary", values: [0.42, 0.61, 0.38, 0.7, 0.55, 0.2, 0.18] },
          { id: "sonnet", label: "Sonnet 5.5", tone: "agent", values: [0.14, 0.2, 0.12, 0.18, 0.16, 0.08, 0.06] },
          { id: "haiku", label: "Haiku 5.5", tone: "ok", values: [0.03, 0.04, 0.02, 0.05, 0.03, 0.01, 0.01] },
        ],
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        label: "Estimated spend per day by model",
        startLabel: "Monday",
        endLabel: "Today",
      },
    ],
  },
  shortcuts: {
    version: 1,
    id: "w-shortcuts",
    title: "Shortcuts",
    icon: "zap",
    accent: "brand",
    size: "m",
    blocks: [
      {
        type: "shortcuts",
        items: [
          { id: "promos", label: "Promos", icon: "play", accent: "ok", action: "run-promos" },
          { id: "backup", label: "Back up", icon: "hard-drive", accent: "primary", action: "run-backup" },
          { id: "clear", label: "Clear", icon: "bell", accent: "warn", action: "run-clear" },
          { id: "parcels", label: "Parcels", icon: "package", accent: "agent", action: "run-parcels" },
        ],
      },
    ],
  },
  parcels: {
    version: 1,
    id: "w-parcels",
    title: "Parcels",
    icon: "package",
    accent: "warn",
    size: "m",
    mono: true,
    blocks: [
      {
        type: "list",
        items: [
          {
            id: "p1",
            title: "EX-2041",
            detail: "Out for delivery",
            value: "Today",
            status: "warn",
            statusLabel: "Due",
          },
          {
            id: "p2",
            title: "EX-1988",
            detail: "Ready",
            value: "Locker 14",
            status: "ok",
            statusLabel: "Ready",
            image: samplePng,
          },
          { id: "p3", title: "EX-2102", detail: "In transit", value: "Dec 9", status: "off", statusLabel: "Waiting" },
        ],
      },
    ],
  },
  note: {
    version: 1,
    id: "w-note",
    title: "From the agent",
    icon: "message",
    tone: "tint",
    blocks: [{ type: "text", text: "Milk is €0.99 at Greenleaf until Sunday. Added to Shopping." }],
  },
  gym: {
    version: 1,
    id: "w-gym",
    title: "Gym entry",
    icon: "globe",
    accent: "danger",
    hideHeader: true,
    blocks: [
      { type: "code", kind: "qr", modules: qrRows(25, 7), label: "Gym entry code" },
      { type: "caption", title: "Gym entry", detail: "Valid today" },
    ],
  },
  gallery: {
    version: 1,
    id: "w-gallery",
    title: "Failed run screenshots",
    icon: "camera",
    accent: "agent",
    size: "w",
    blocks: [
      {
        type: "gallery",
        items: [
          { id: "g1", label: "Offers tab", failed: true, src: samplePng, action: "open-shot-1" },
          { id: "g2", label: "Coupon field", src: samplePng, action: "open-shot-2" },
          { id: "g3", label: "Cart", src: "/media/shots/cart.png", action: "open-shot-3" },
          { id: "g4", label: "No image yet" },
        ],
      },
    ],
  },
  steps: {
    version: 1,
    id: "w-steps",
    title: "Steps",
    icon: "heart",
    accent: "ok",
    hideHeader: true,
    blocks: [
      {
        type: "stat",
        value: "7,812",
        caption: "of 10,000",
        variant: "tile",
        ring: { value: 78, label: "78% of goal" },
      },
      { type: "caption", title: "Steps" },
    ],
  },
  promos: {
    version: 1,
    id: "w-promos",
    title: "Promos",
    icon: "list-checks",
    accent: "agent",
    tone: "solid",
    hideHeader: true,
    blocks: [
      {
        type: "progress",
        value: 6,
        max: 7,
        label: "Promos activated",
        valueText: "6",
        suffix: "/7",
        caption: "activated",
      },
    ],
  },
  tier: {
    version: 1,
    id: "w-tier",
    title: "Status",
    icon: "shield",
    accent: "primary",
    size: "m",
    blocks: [
      {
        type: "tier",
        name: "Gold",
        value: 7200,
        max: 10000,
        label: "Progress to Platinum",
        next: "2,800 pts to Platinum",
      },
      { type: "divider" },
      {
        type: "row",
        blocks: [
          { type: "progress", value: 3, max: 4, label: "Weekly goals", variant: "mini", valueText: "3 of 4" },
          { type: "ring", value: 40, label: "40% of the monthly budget" },
          {
            type: "button",
            label: "Redeem",
            action: "redeem",
            variant: "primary",
            fields: [
              { kind: "number", name: "points", label: "Points", min: 100, max: 7200, step: 100, unit: "pts" },
              {
                kind: "select",
                name: "reward",
                label: "Reward",
                options: [
                  { value: "coffee", label: "Coffee" },
                  { value: "voucher", label: "€5 voucher" },
                ],
              },
              { kind: "switch", name: "notify", label: "Tell me when it is ready" },
              { kind: "text", name: "note", label: "Note", maxLength: 120, multiline: true },
            ],
          },
        ],
      },
      { type: "updated", at: sampleWidgetNow - 5 * minute, by: "Built-in agent" },
    ],
  },
  image: {
    version: 1,
    id: "w-image",
    title: "Front door",
    icon: "camera",
    size: "m",
    blocks: [
      { type: "image", src: samplePng, alt: "Front door camera, last frame" },
      { type: "button", label: "Refresh", action: "refresh-camera" },
    ],
  },
  long: {
    version: 1,
    id: "w-long",
    title: text.long,
    icon: "sparkles",
    maker: text.long,
    size: "m",
    blocks: [
      { type: "text", text: `${text.long} ${text.unbroken} ${text.long}` },
      { type: "stat", value: "1,234,567,890,123", unit: text.long, delta: "+99,999", caption: text.long },
      {
        type: "list",
        items: [{ id: "l1", title: text.unbroken, detail: text.long, value: text.unbroken, status: "busy" }],
      },
      { type: "button", label: text.long, action: "long" },
    ],
  },
  short: {
    version: 1,
    id: "w-short",
    title: "A",
    blocks: [
      { type: "stat", value: "1" },
      { type: "text", text: "Ok" },
    ],
  },
  empty: {
    version: 1,
    id: "w-empty",
    title: "Nothing yet",
    icon: "clock",
    size: "m",
    blocks: [
      { type: "list", items: [], empty: "No parcels on the way" },
      { type: "chart", kind: "line", values: [], label: "Empty chart", empty: "No data yet" },
    ],
  },
  bare: { version: 1, id: "w-bare", title: "No blocks" },
  many: {
    version: 1,
    id: "w-many",
    title: "Every run",
    icon: "chart",
    size: "l",
    blocks: [
      {
        type: "chart",
        kind: "spark",
        values: many(512, (index) => Math.round(50 + 40 * Math.sin(index / 9) + (index % 7))),
        label: "Runs over time",
      },
      {
        type: "list",
        maxItems: 6,
        items: many(50, (index) => ({
          id: `run-${index}`,
          title: `Run ${index + 1}`,
          detail: index % 3 === 0 ? "Failed" : "Done",
          status: index % 3 === 0 ? "error" : "ok",
        })),
      },
    ],
  },
  rtl: {
    version: 1,
    id: "w-rtl",
    title: "نقاط المتجر",
    icon: "coins",
    accent: "ok",
    size: "m",
    blocks: [
      { type: "stat", value: "١٨٬٤٥٠", unit: "نقطة", caption: "هذا الأسبوع" },
      { type: "text", text: "الحليب بسعر مخفض حتى يوم الأحد" },
      { type: "button", label: "استبدال", action: "redeem" },
    ],
  },
  invalid: {
    version: 1,
    id: "w-invalid",
    title: "Partly broken",
    icon: "no-such-icon",
    accent: "scarlet",
    blocks: [
      { type: "text", text: "This block survives." },
      { type: "marquee", text: "Unknown block type" },
      { type: "image", src: "javascript:alert(1)", alt: "Hostile link" },
      { type: "image", src: "data:image/svg+xml;utf8,<svg/>", alt: "SVG is not allowed" },
      { type: "stat" },
      { type: "chart", kind: "pie", values: [1, 2], label: "Unknown chart" },
      { type: "row", blocks: [{ type: "row", blocks: [{ type: "row", blocks: [{ type: "row", blocks: [] }] }] }] },
      "not a block",
      { type: "button", label: "Still here", action: "still-here" },
    ],
  },
} as const satisfies Record<string, object>
