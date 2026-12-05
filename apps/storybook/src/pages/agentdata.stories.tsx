import { ActorTag, Button, InspectorBox, InspectorGroup, Meter, SwitchRow, type ActorKind } from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Archive, Code, Download, Sparkles, Trash2, type LucideIcon } from "lucide-react"
import { fn } from "storybook/test"
import { blob, col, DataPage, type DataPageConfig, type DataStack, type DataTable } from "./data-page"

interface Owner extends DataStack {
  owner: [ActorKind, string]
}

const j = (value: unknown) => JSON.stringify(value)

function owner(
  id: string,
  name: string,
  description: string,
  icon: DataStack["icon"],
  actor: [ActorKind, string],
  files: [string, string][],
): Owner {
  return { id, name, description, icon, owner: actor, files: files.map(([n, size]) => ({ name: n, size })) }
}

const ownerTones = {
  task: "bg-agent-soft text-agent",
  skill: "bg-warn-soft text-warn",
  memory: "bg-primary-soft text-primary",
} as const

function ownerIcon(kind: keyof typeof ownerTones, Icon: LucideIcon) {
  return (
    <span className={`squircle-strong grid size-5 place-items-center rounded-sm-plus ${ownerTones[kind]}`}>
      <Icon className="size-3.5" />
    </span>
  )
}

const taskAgent = ownerIcon("task", Sparkles)
const taskScript = ownerIcon("task", Code)
const skill = ownerIcon("skill", Code)
const memory = ownerIcon("memory", Sparkles)

const TASKS: Owner[] = [
  owner(
    "a-parcels",
    "Track parcels and remind me",
    "AI task · Built-in agent",
    taskAgent,
    ["task", "Track parcels and remind me"],
    [
      ["parcels.db", "184 KB"],
      ["carriers_cache.db", "36 KB"],
    ],
  ),
  owner(
    "a-promos",
    "Morning promos",
    "Script task",
    taskScript,
    ["task", "Morning promos"],
    [["promo_history.db", "420 KB"]],
  ),
  owner(
    "a-digest",
    "Weekly Notewise digest",
    "AI task · Claude via MCP",
    taskAgent,
    ["task", "Weekly Notewise digest"],
    [
      ["digest.db", "92 KB"],
      ["seen_notes.db", "40 KB"],
      ["summaries.db", "1.2 MB"],
    ],
  ),
]

const SKILLS: Owner[] = [
  owner(
    "a-budget",
    "greenleaf/budget.ts",
    "Skill",
    skill,
    ["skill", "greenleaf/budget.ts"],
    [
      ["prices.db", "2.6 MB"],
      ["receipts.db", "5.1 MB"],
      ["budget.db", "64 KB"],
      ["price_alerts.db", "18 KB"],
      ["stores.db", "12 KB"],
    ],
  ),
  owner(
    "a-fit",
    "fittrail/export-runs.ts",
    "Skill",
    skill,
    ["skill", "fittrail/export-runs.ts"],
    [["runs.db", "780 KB"]],
  ),
]

const MEMORY: Owner[] = [
  owner(
    "a-mem",
    "Built-in agent",
    "Long-term memory",
    memory,
    ["agent", "Built-in agent"],
    [
      ["memory.db", "3.3 MB"],
      ["embeddings.db", "48 MB"],
      ["chat_index.db", "6.0 MB"],
    ],
  ),
]

const OWNERS = [...TASKS, ...SKILLS, ...MEMORY]

const migrations: DataTable = {
  rows: 4,
  columns: [
    col("version", "INTEGER", "integer", true, true),
    col("sql", "TEXT", "text", false, true),
    col("applied_by", "TEXT", "text", false, true),
    col("applied_at", "INTEGER", "time", false, true),
  ],
  data: [
    [1, "CREATE TABLE parcels (…)", "Built-in agent", 1764320000],
    [2, "ALTER TABLE parcels ADD eta TEXT", "Built-in agent", 1764500000],
    [3, "CREATE INDEX idx_parcels_status ON parcels(status)", "You", 1764600000],
    [4, "ALTER TABLE parcels ADD locker TEXT", "Built-in agent", 1764850000],
  ],
}

const TABLES: Record<string, Record<string, DataTable>> = {
  "a-parcels": {
    parcels: {
      rows: 23,
      columns: [
        col("id", "INTEGER", "integer", true, true),
        col("tracking", "TEXT", "text", false, true),
        col("carrier", "TEXT", "text", false, true),
        col("status", "TEXT", "text", false, true),
        col("eta", "TEXT", "json"),
        col("locker", "TEXT", "text"),
        col("updated_at", "INTEGER", "time", false, true),
      ],
      data: [
        [
          1,
          "EX-2041",
          "Parcelo",
          "out_for_delivery",
          j({ from: "16:00", to: "18:00", day: "2026-12-04" }),
          null,
          1764853200,
        ],
        [2, "EX-1988", "Parcelo", "ready", j({ day: "2026-12-03" }), "Locker 14", 1764770000],
        [3, "EX-2102", "Parcelo", "in_transit", j({ day: "2026-12-09", confidence: 0.7 }), null, 1764840000],
        [4, "EX-1730", "Parcelo", "delivered", null, null, 1764100000],
      ],
      indexes: [{ name: "idx_parcels_status", columns: ["status"] }],
    },
    events: {
      rows: 212,
      columns: [
        col("id", "INTEGER", "integer", true, true),
        col("parcel_id", "INTEGER", "integer", false, true),
        col("at", "INTEGER", "time", false, true),
        col("text", "TEXT", "text", false, true),
        col("screenshot", "BLOB", "blob"),
      ],
      data: [
        [901, 1, 1764853200, "Out for delivery", blob(86016, "image/png", 7)],
        [900, 1, 1764830000, "Arrived at the depot", null],
        [899, 3, 1764840000, "Handed to the carrier", null],
      ],
    },
    _migrations: migrations,
  },
  "a-mem": {
    memory: {
      rows: 318,
      columns: [
        col("key", "TEXT", "text", true, true),
        col("value", "TEXT", "json", false, true),
        col("written_by", "TEXT", "text", false, true),
        col("updated_at", "INTEGER", "time", false, true),
      ],
      data: [
        [
          "prefs.shopping",
          j({ store: "Greenleaf", avoid: ["lactose-free"], budget: "vault:grocery-budget-eur" }),
          "Built-in agent",
          1764850000,
        ],
        ["people.mira", j({ relation: "friend", chat: "Chatterly" }), "Built-in agent", 1764700000],
        ["apps.parcelo.login", j({ note: "Signs out every ~14 days" }), "Claude via MCP", 1764600000],
      ],
      indexes: [{ name: "sqlite_autoindex_memory_1", columns: ["key"], unique: true }],
    },
    embeddings: {
      rows: 9120,
      columns: [
        col("id", "INTEGER", "integer", true, true),
        col("text", "TEXT", "text", false, true),
        col("vector", "BLOB", "blob", false, true),
      ],
      data: [
        [1, "Milk is €0.99 at Greenleaf until Sunday", blob(3072, "float32 × 768", 8)],
        [2, "Parcel EX-2041 arrives today 16–18", blob(3072, "float32 × 768", 9)],
      ],
    },
    _migrations: migrations,
  },
}

function generic(stack: DataStack): Record<string, DataTable> {
  const name = (stack.files[0]?.name ?? "data.db").replace(".db", "")
  return {
    [name]: {
      rows: 640,
      columns: [
        col("id", "INTEGER", "integer", true, true),
        col("item", "TEXT", "text", false, true),
        col("value", "REAL", "real"),
        col("source", "TEXT", "json"),
        col("seen_at", "INTEGER", "time", false, true),
      ],
      data: [
        [1, "Milk 1 L", 0.99, j({ app: "Greenleaf", run: "#41" }), 1764850000],
        [2, "Rye bread", 2.4, j({ app: "Greenleaf", run: "#41" }), 1764850000],
        [3, "Apples 1 kg", 2.69, null, 1764760000],
        [4, "Coffee beans 500 g", 7.49, j({ app: "Greenleaf", promo: true }), 1764600000],
      ],
    },
    _migrations: migrations,
  }
}

function ownerOf(stack: DataStack): [ActorKind, string] {
  return OWNERS.find((o) => o.id === stack.id)?.owner ?? ["you", ""]
}

function Extra({ stack }: { stack: DataStack }) {
  const big = stack.id === "a-mem"
  const used = big ? 57.3 : 7.8
  const files = stack.files.length
  return (
    <>
      <InspectorGroup title="Limits">
        <InspectorBox>
          <div className="grid min-w-0 gap-1.5">
            <div className="flex min-w-0 justify-between gap-2 text-xs">
              <span className="min-w-0 truncate tabular-nums">
                {used} MB in {files} {files === 1 ? "file" : "files"}
              </span>
              <span className="shrink-0 text-muted-foreground">cap 64 MB</span>
            </div>
            <Meter
              value={used}
              max={64}
              label="Storage used"
              valueText={`${used} of 64 MB`}
              thresholds={{ warn: 0.75, danger: 0.95 }}
            />
          </div>
        </InspectorBox>
      </InspectorGroup>
      <InspectorGroup title="Who may use it">
        <InspectorBox>
          <SwitchRow label="Owner writes" defaultChecked onCheckedChange={fn()} />
          <SwitchRow label="Owner changes the schema" defaultChecked onCheckedChange={fn()} />
          <SwitchRow label="Other agents read" onCheckedChange={fn()} />
          <div className="flex min-w-0 items-center justify-between gap-2.5 text-sm text-muted-foreground">
            <span className="min-w-0 truncate">MCP clients</span>
            <span className="shrink-0">Read-only</span>
          </div>
        </InspectorBox>
      </InspectorGroup>
      <InspectorGroup>
        <div className="flex min-w-0 flex-wrap gap-1.5">
          <Button onClick={fn()}>
            <Download aria-hidden />
            Export
          </Button>
          <Button onClick={fn()}>
            <Archive aria-hidden />
            Snapshot
          </Button>
          <Button variant="danger-ghost" onClick={fn()}>
            <Trash2 aria-hidden />
            Reset
          </Button>
        </div>
      </InspectorGroup>
    </>
  )
}

const config: DataPageConfig = {
  section: "agentdata",
  subtitle: "Databases that tasks, skills and agents keep",
  unit: "owners",
  filterLabel: "Filter tasks, skills and files",
  groups: [
    { key: "tasks", label: "Tasks", stacks: TASKS },
    { key: "skills", label: "Skills", stacks: SKILLS },
    { key: "memory", label: "Agent memory", stacks: MEMORY },
  ],
  tables: (stack) => TABLES[stack.id] ?? generic(stack),
  path: (stack, file) => `/srv/popcan/agent-data/${stack.id.slice(2)}/${file}`,
  sql: () =>
    "SELECT tracking, status, json_extract(eta, '$.from') AS from_time\nFROM parcels\nWHERE status != 'delivered';",
  sqlNote: "Runs on the live database. Writes need your approval.",
  fileRows: (stack) => {
    const [actor, detail] = ownerOf(stack)
    return [
      ["Owner", <ActorTag key="owner" actor={actor} detail={detail || undefined} />],
      ["Last write", "Today 14:00"],
      ["Schema version", "4"],
    ]
  },
  extra: (stack) => <Extra stack={stack} />,
  import: {
    buttonLabel: "Add database",
    dialogTitle: "Add a database",
    destination: "Agents and skills you allow can read it.",
    dropTitle: "Drop a SQLite file to add it",
    dropDescription: "Agents and skills you allow can read it.",
    dropRejected: (name) => `${name} is not a SQLite database. Drop a .db, .sqlite, .sqlite3 or .db3 file.`,
  },
}

const meta = {
  title: "Pages/Agent data",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <DataPage config={config} start={["a-parcels", "parcels.db", "parcels"]} />,
}

export const AgentMemory: Story = {
  render: () => <DataPage config={config} start={["a-mem", "memory.db", "memory"]} />,
}

export const Sql: Story = {
  render: () => <DataPage config={config} start={["a-parcels", "parcels.db", "parcels"]} view="sql" />,
}

export const AddDatabase: Story = {
  render: () => <DataPage config={config} start={["a-parcels", "parcels.db", "parcels"]} importing />,
}

export const DropOverlay: Story = {
  render: () => <DataPage config={config} start={["a-parcels", "parcels.db", "parcels"]} dropping />,
}

export const NotSqlite: Story = {
  render: () => (
    <DataPage
      config={config}
      start={["a-parcels", "parcels.db", "parcels"]}
      dropError="notes.txt is not a SQLite database. Drop a .db, .sqlite, .sqlite3 or .db3 file."
    />
  ),
}
