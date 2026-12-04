import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { ActivityTable, type ActivityEntry } from "./activity-table"

const now = Date.UTC(2026, 11, 4, 12, 30)
const agents = ["Built-in agent", "Claude via MCP", "Script"]
const devices = ["Daily phone", "Tablet 11″", "Test phone"]
const notes = ["Opened the parcel list", "Added a calendar reminder", "Asked for approval in Inbox", "Read 3 notes"]
const actions = ["launch app=Parcelo", "intent=calendar.insert", "notify owner", 'tap text="EX-2041"']

const entries: ActivityEntry[] = many(57, (i) => ({
  id: `a${i}`,
  at: now - i * 17 * 60_000,
  agent: agents[i % agents.length] ?? "Agent",
  device: devices[i % devices.length] ?? "Device",
  note: notes[i % notes.length] ?? "",
  action: actions[i % actions.length] ?? "",
}))

const meta = {
  title: "Components/Tasks/ActivityTable",
  component: ActivityTable,
  args: {
    label: "Agent activity",
    entries: entries.slice(0, 10),
    now,
    offsetMinutes: 120,
    paging: { page: 0, pageSize: 10, total: entries.length, onPageChange: fn() },
  },
} satisfies Meta<typeof ActivityTable>

export default meta
type Story = StoryObj<typeof meta>

function PagedDemo() {
  const [page, setPage] = useState(0)
  const pageSize = 10
  return (
    <ActivityTable
      label="Agent activity"
      entries={entries.slice(page * pageSize, page * pageSize + pageSize)}
      now={now}
      offsetMinutes={120}
      paging={{ page, pageSize, total: entries.length, onPageChange: setPage }}
    />
  )
}

export const Default: Story = {}

export const Paged: Story = { render: () => <PagedDemo /> }

export const Loading: Story = { args: { loading: true } }

export const Empty: Story = { args: { entries: [], paging: { page: 0, pageSize: 10, total: 0, onPageChange: fn() } } }

export const Cards: Story = { args: { layout: "cards" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={320}>
      <ActivityTable
        {...args}
        entries={[
          { id: "x", at: now, agent: text.unbroken, device: text.long, note: text.long, action: text.unbroken },
        ]}
        paging={{ page: 0, pageSize: 10, total: 1, onPageChange: fn() }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ActivityTable
        {...args}
        labels={{ time: "الوقت", agent: "الوكيل", device: "الجهاز", note: "ملاحظة", action: "الإجراء" }}
        entries={[
          {
            id: "r",
            at: now,
            agent: "الوكيل المدمج",
            device: "الهاتف",
            note: "فتح قائمة الطرود",
            action: "launch app=Parcelo",
          },
        ]}
        paging={{ page: 0, pageSize: 10, total: 1, onPageChange: fn() }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ActivityTable {...args} entries={entries.slice(0, 3)} layout="cards" />
    </LookGrid>
  ),
}
