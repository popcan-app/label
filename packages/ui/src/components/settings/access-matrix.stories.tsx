import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Plug } from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { AccessMatrix, type AccessCapability, type AccessRow } from "./access-matrix"
import type { LevelOption } from "./level-select"

type Level = "none" | "read" | "write" | "ask" | "yes"

const dataLevels: LevelOption<Level>[] = [
  { value: "none", label: "None", tone: "neutral" },
  { value: "read", label: "Read", tone: "primary" },
  { value: "write", label: "Read and edit", tone: "agent" },
]

const callLevels: LevelOption<Level>[] = [
  { value: "none", label: "None", tone: "neutral" },
  { value: "ask", label: "Ask first", tone: "warn" },
  { value: "yes", label: "Allowed", tone: "ok" },
]

const capabilities: AccessCapability<Level>[] = [
  { id: "contacts", label: "Contacts", levels: dataLevels },
  { id: "calls", label: "Call log", levels: dataLevels },
  { id: "place", label: "Place calls", levels: callLevels },
]

const chip = (tone: string, icon: ReactNode) => (
  <span className={`squircle grid size-7.5 place-items-center rounded-lg [&_svg]:size-3.5 ${tone}`}>{icon}</span>
)

const rows: AccessRow<Level>[] = [
  {
    id: "agent",
    name: "Built-in agent",
    description: "Names and numbers only, no notes",
    icon: chip("bg-agent-soft text-agent", <Bot />),
    levels: { contacts: "read", calls: "read", place: "ask" },
  },
  {
    id: "mcp",
    name: "Claude via MCP",
    description: "Token: Claude Desktop",
    icon: chip("bg-primary-soft text-primary", <Plug />),
    levels: { contacts: "read", calls: "none", place: "ask" },
  },
  { id: "editor", name: "Code editor", levels: { contacts: "none" } },
]

const meta = {
  title: "Components/Settings/AccessMatrix",
  component: AccessMatrix,
  args: { label: "Agents and clients", capabilities, rows, onLevelChange: fn() },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof AccessMatrix>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

export const OneRowLocked: Story = { args: { rows: rows.map((row) => ({ ...row, disabled: row.id === "mcp" })) } }

export const ZeroRows: Story = { args: { rows: [], empty: "No agents or clients yet" } }

export const ManyRows: Story = {
  args: {
    rows: many(240, (index) => ({
      id: `app-${index}`,
      name: `App ${index + 1}`,
      description: "Phone 6.1″",
      levels: {},
    })),
  },
}

export const LongTextNarrow: Story = {
  args: {
    capabilities: [{ id: "long", label: text.long, levels: [{ value: "none", label: text.long, tone: "neutral" }] }],
    rows: [{ id: "unbroken", name: text.unbroken, description: text.long, levels: { long: "none" } }],
  },
  render: (args) => (
    <Narrow width={320}>
      <AccessMatrix {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    label: "الوكلاء",
    capabilities: [
      { id: "contacts", label: "جهات الاتصال", levels: [{ value: "read", label: "قراءة", tone: "primary" }] },
    ],
    rows: [{ id: "agent", name: "الوكيل المدمج", description: "الأسماء فقط", levels: { contacts: "read" } }],
    labels: { who: "من" },
  },
  render: (args) => (
    <div dir="rtl">
      <AccessMatrix {...args} />
    </div>
  ),
}

function EditingDemo() {
  const [state, setState] = useState(rows)
  return (
    <AccessMatrix
      label="Agents and clients"
      capabilities={capabilities}
      rows={state}
      onLevelChange={(rowId, capabilityId, level) =>
        setState((all) =>
          all.map((row) => (row.id === rowId ? { ...row, levels: { ...row.levels, [capabilityId]: level } } : row)),
        )
      }
    />
  )
}

export const Interactive: Story = { render: () => <EditingDemo /> }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AccessMatrix {...args} />
    </LookGrid>
  ),
}
