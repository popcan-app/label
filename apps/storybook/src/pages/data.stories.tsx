import { AppIcon, Button, InspectorGroup, type AppColor, type CellValue } from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Download, RefreshCw } from "lucide-react"
import { fn } from "storybook/test"
import { blob, col, DataPage, type DataPageConfig, type DataStack, type DataTable } from "./data-page"

const APPS: Record<string, { name: string; pkg: string; color: AppColor }> = {
  G: { name: "Greenleaf Market", pkg: "com.example.greenleaf", color: "green" },
  P: { name: "Parcelo", pkg: "net.example.parcelo", color: "amber" },
  C: { name: "Chatterly", pkg: "com.example.chatterly", color: "blue" },
  N: { name: "Notewise", pkg: "org.example.notewise", color: "yellow" },
  T: { name: "Test Shop", pkg: "com.example.testshop", color: "violet" },
  B: { name: "Bankly", pkg: "com.example.bankly", color: "teal" },
  K: { name: "Calendar", pkg: "android.calendar", color: "orange" },
  F: { name: "FitTrail", pkg: "com.example.fittrail", color: "pink" },
}

interface AppStack extends DataStack {
  pkg: string
}

function app(id: string, key: string, files: [string, string][]): AppStack {
  const info = APPS[key] ?? { name: key, pkg: key, color: "slate" }
  return {
    id,
    name: info.name,
    pkg: info.pkg,
    icon: <AppIcon name={info.name} color={info.color} size="sm" />,
    files: files.map(([name, size]) => ({ name, size })),
  }
}

const packageOf = (stack: DataStack) => ("pkg" in stack && typeof stack.pkg === "string" ? stack.pkg : stack.id)

const longId = `promo_${"x7Qk2".repeat(14)}`
const j = (value: unknown) => JSON.stringify(value)

const offers: CellValue[][] = [
  [
    101,
    "Double points on dairy",
    200,
    1765065600,
    1,
    j({ tier: "gold", tags: ["dairy", "weekly"], limit: 1 }),
    blob(2458, "image/png", 1),
  ],
  [102, "−20% on fresh bread", 0, 1765152000, 1, j({ tier: "any", coupon: "BREAD20" }), blob(1946, "image/png", 2)],
  [103, "عرض خاص على الفواكه", 150, 1765238400, 0, null, null],
  [104, longId, 50, 1765324800, 1, j({ source: "push", campaign: longId }), blob(880, "image/webp", 3)],
  [
    105,
    "Free coffee with any purchase over €15",
    80,
    null,
    1,
    j({ tier: "silver", stores: [12, 40, 77] }),
    blob(3174, "image/png", 4),
  ],
  [
    106,
    "Weekend barbecue bundle",
    300,
    1765411200,
    0,
    j({ tier: "gold", bundle: ["sausages", "buns", "sauce"] }),
    null,
  ],
  [107, "", 0, null, 0, j({}), null],
  [108, "Birthday bonus", 500, 1765497600, 1, j({ tier: "any", once: true }), blob(12288, "image/jpeg", 5)],
]

const TABLES: Record<string, DataTable> = {
  offers: {
    rows: 1284,
    columns: [
      col("id", "INTEGER", "integer", true, true),
      col("title", "TEXT", "text", false, true),
      col("points", "INTEGER", "integer"),
      col("expires_at", "INTEGER", "time"),
      col("active", "INTEGER", "bool", false, true),
      col("meta", "TEXT", "json"),
      col("banner", "BLOB", "blob"),
    ],
    data: offers,
    indexes: [
      { name: "idx_offers_active", columns: ["active", "expires_at"] },
      { name: "idx_offers_title", columns: ["title"] },
    ],
  },
  loyalty_card: {
    rows: 1,
    columns: [
      col("id", "INTEGER", "integer", true, true),
      col("number", "TEXT", "text", false, true),
      col("barcode", "BLOB", "blob"),
      col("balance", "INTEGER", "integer", false, true),
      col("updated_at", "INTEGER", "time", false, true),
    ],
    data: [[1, "GL 4400 1234 5678", blob(640, "image/png", 6), 18450, 1764855600]],
  },
  kv_store: {
    rows: 42,
    columns: [col("key", "TEXT", "text", true, true), col("value", "TEXT", "json")],
    data: [
      ["session", j({ user: "user-29f1", expires: 1764900000 })],
      ["flags", j({ newCheckout: true, dark: false })],
      ["last_sync", j({ at: 1764855600, ok: true })],
      ["onboarding", j({ done: true, steps: 4 })],
    ],
    indexes: [{ name: "sqlite_autoindex_kv_store_1", columns: ["key"], unique: true }],
  },
  cart_items: {
    rows: 3,
    columns: [
      col("id", "INTEGER", "integer", true, true),
      col("sku", "TEXT", "text", false, true),
      col("qty", "INTEGER", "integer", false, true),
      col("price", "REAL", "real", false, true),
    ],
    data: [
      [1, "MILK-1L", 2, 1.19],
      [2, "BREAD-RYE", 1, 2.4],
      [3, "APPLE-GALA", 6, 0.45],
    ],
  },
  android_metadata: { rows: 1, columns: [col("locale", "TEXT", "text")], data: [["en_US"]] },
}

const config: DataPageConfig = {
  section: "data",
  subtitle: "SQLite databases of installed apps",
  unit: "apps",
  filterLabel: "Filter apps and files",
  groups: [
    {
      key: "phone",
      label: "Phone 6.1″",
      status: "ok",
      statusLabel: "Online",
      stacks: [
        app("p-G", "G", [
          ["greenleaf.db", "2.1 MB"],
          ["offers_cache.db", "412 KB"],
          ["analytics.db", "96 KB"],
        ]),
        app("p-C", "C", [
          ["chatterly.db", "18 MB"],
          ["media_index.db", "3.4 MB"],
          ["search_fts.db", "6.2 MB"],
          ["drafts.db", "44 KB"],
          ["e2e_keys.db", "28 KB"],
          ["wal_backup.db", "1.1 MB"],
        ]),
        app("p-P", "P", [
          ["parcelo.db", "640 KB"],
          ["room_cache.db", "120 KB"],
        ]),
        app("p-N", "N", [["notes.db", "880 KB"]]),
      ],
    },
    {
      key: "tablet",
      label: "Tablet 11″",
      status: "off",
      statusLabel: "Asleep",
      note: "Asleep · read from the 04:00 backup",
      stacks: [
        app("t-T", "T", [
          ["testshop.db", "310 KB"],
          ["feature_flags.db", "12 KB"],
        ]),
      ],
    },
    {
      key: "daily",
      label: "Daily",
      status: "ok",
      statusLabel: "Online",
      stacks: [
        app("d-B", "B", [
          ["bankly.db", "1.6 MB"],
          ["sessions.db", "36 KB"],
        ]),
        app("d-K", "K", [
          ["calendar.db", "2.8 MB"],
          ["reminders.db", "88 KB"],
          ["sync_state.db", "40 KB"],
          ["attendees.db", "212 KB"],
        ]),
        app("d-F", "F", [["fittrail.db", "9.7 MB"]]),
      ],
    },
  ],
  tables: () => TABLES,
  path: (stack, file) => `/data/data/${packageOf(stack)}/databases/${file}`,
  sql: () => "SELECT id, title, points\nFROM offers\nWHERE active = 1\nORDER BY expires_at\nLIMIT 50;",
  sqlNote: "Read-only. Runs against a copy taken at 14:18.",
  fileRows: () => [
    ["Copied", "Today 14:18"],
    ["User version", "27"],
  ],
  extra: () => (
    <InspectorGroup>
      <div className="flex min-w-0 flex-wrap gap-1.5">
        <Button onClick={fn()}>
          <RefreshCw aria-hidden />
          Refresh copy
        </Button>
        <Button onClick={fn()}>
          <Download aria-hidden />
          Download
        </Button>
      </div>
    </InspectorGroup>
  ),
}

const meta = {
  title: "Pages/Apps data",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <DataPage config={config} start={["p-G", "greenleaf.db", "offers"]} /> }

export const Schema: Story = {
  render: () => <DataPage config={config} start={["p-G", "greenleaf.db", "offers"]} view="schema" />,
}

export const Sql: Story = {
  render: () => <DataPage config={config} start={["p-G", "greenleaf.db", "offers"]} view="sql" />,
}

export const Loading: Story = {
  render: () => <DataPage config={config} start={["p-G", "greenleaf.db", "offers"]} loading />,
}

export const JsonCell: Story = {
  render: () => <DataPage config={config} start={["p-G", "greenleaf.db", "offers"]} startCell={{ row: 0, col: 5 }} />,
}
