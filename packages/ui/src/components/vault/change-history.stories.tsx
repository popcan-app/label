import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ChangeHistory, type ChangeHistoryItem } from "./change-history"

const items: ChangeHistoryItem[] = [
  {
    id: "h1",
    actor: "agent",
    actorLabel: "Built-in agent",
    time: "Today 13:02",
    summary: "Password changed after reset flow",
    kind: "value",
  },
  {
    id: "h2",
    actor: "skill",
    actorDetail: "greenleaf/login.ts",
    time: "Dec 1, 09:14",
    summary: "Read for sign-in",
    kind: "read",
  },
  {
    id: "h3",
    actor: "mcp",
    actorDetail: "Desktop client",
    time: "Nov 30, 16:20",
    summary: "Read during sign-up",
    kind: "read",
  },
  { id: "h4", actor: "task", actorDetail: "Morning briefing", time: "Nov 29, 07:00", summary: "Read", kind: "read" },
  { id: "h5", actor: "you", time: "Nov 28, 18:40", summary: "Created", kind: "create" },
]

const meta = {
  title: "Components/Vault/ChangeHistory",
  component: ChangeHistory,
  args: { items, onExpandedChange: fn() },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ChangeHistory>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { items: [] } }

const longList = many(30, (index): ChangeHistoryItem => ({
  id: `c${index}`,
  actor: index % 3 === 0 ? "you" : index % 3 === 1 ? "agent" : "skill",
  time: `Nov ${(index % 28) + 1}, 10:${String(index).padStart(2, "0")}`,
  summary: index % 4 === 0 ? "Value changed" : "Read",
  kind: index % 4 === 0 ? "value" : "read",
}))

export const ManyCollapsed: Story = { args: { items: longList, maxItems: 4 } }

export const ManyExpanded: Story = { args: { items: longList, maxItems: 4, defaultExpanded: true } }

export const WithLoadMore: Story = {
  args: { items: longList.slice(0, 6), maxItems: 4, defaultExpanded: true, hasMore: true, onLoadMore: fn() },
}

export const LoadingMore: Story = {
  args: { items: items.slice(0, 3), hasMore: true, onLoadMore: fn(), loadingMore: true },
}

export const Deleted: Story = {
  args: { items: [{ id: "d1", actor: "you", time: "Today 09:00", summary: "Deleted and restored", kind: "delete" }] },
}

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={220}>
      <ChangeHistory
        {...args}
        items={[
          {
            id: "l1",
            actor: "skill",
            actorDetail: text.unbroken,
            time: "Today 13:02",
            summary: text.long,
            kind: "value",
          },
          { id: "l2", actor: "mcp", actorDetail: text.long, time: "Today 12:00", summary: text.unbroken, kind: "read" },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ChangeHistory
        {...args}
        label="السجل"
        items={[
          {
            id: "r1",
            actor: "agent",
            actorLabel: "الوكيل",
            time: "اليوم ١٣:٠٢",
            summary: "تم تغيير كلمة المرور",
            kind: "value",
          },
          { id: "r2", actor: "you", actorLabel: "أنت", time: "أمس", summary: "تم الإنشاء", kind: "create" },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ChangeHistory {...args} items={items.slice(0, 3)} />
    </LookGrid>
  ),
}
