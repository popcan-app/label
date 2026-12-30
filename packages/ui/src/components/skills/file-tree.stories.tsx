import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { FileTree } from "./file-tree"
import type { FileTreeNode } from "./file-tree-model"

const nodes: FileTreeNode[] = [
  {
    id: "greenleaf",
    name: "greenleaf",
    kind: "folder",
    children: [
      { id: "greenleaf/activate-promos.ts", name: "activate-promos.ts", kind: "file", status: "modified" },
      { id: "greenleaf/login.ts", name: "login.ts", kind: "file" },
      { id: "greenleaf/read-barcode.ts", name: "read-barcode.ts", kind: "file" },
      { id: "greenleaf/budget.ts", name: "budget.ts", kind: "file", status: "untracked" },
    ],
  },
  {
    id: "parcelo",
    name: "parcelo",
    kind: "folder",
    children: [{ id: "parcelo/track-parcels.ts", name: "track-parcels.ts", kind: "file" }],
  },
  {
    id: "system",
    name: "system",
    kind: "folder",
    children: [
      { id: "system/clear-notifications.ts", name: "clear-notifications.ts", kind: "file" },
      { id: "system/daily-backup.ts", name: "daily-backup.ts", kind: "file", status: "deleted" },
    ],
  },
  {
    id: "lib",
    name: "lib",
    kind: "folder",
    children: [{ id: "lib/retry.ts", name: "retry.ts", kind: "file", status: "added" }],
  },
]

const meta = {
  title: "Components/Skills/FileTree",
  component: FileTree,
  args: {
    label: "Skill files",
    nodes,
    defaultExpanded: ["greenleaf", "parcelo"],
    selectedId: "greenleaf/activate-promos.ts",
    onSelect: fn(),
    onExpandedChange: fn(),
  },
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-1">{Story()}</div>],
} satisfies Meta<typeof FileTree>

export default meta
type Story = StoryObj<typeof meta>

export const ChosenFolders: Story = { args: { selectFolders: true } }

export const Default: Story = {}

function SelectableDemo() {
  const [selected, setSelected] = useState("greenleaf/login.ts")
  const [expanded, setExpanded] = useState<readonly string[]>(["greenleaf"])
  return (
    <FileTree
      label="Skill files"
      nodes={nodes}
      expanded={expanded}
      onExpandedChange={setExpanded}
      selectedId={selected}
      onSelect={setSelected}
    />
  )
}

export const Interactive: Story = { render: () => <SelectableDemo /> }

export const Collapsed: Story = { args: { defaultExpanded: [] } }

export const Empty: Story = { args: { nodes: [] } }

const manyNodes: FileTreeNode[] = [
  {
    id: "big",
    name: "generated",
    kind: "folder",
    children: many(80, (index) => ({ id: `big/${index}`, name: `skill-${index + 1}.ts`, kind: "file" as const })),
  },
]

export const ManyCapped: Story = { args: { nodes: manyNodes, defaultExpanded: ["big"], maxRows: 30 } }

const longNodes: FileTreeNode[] = [
  {
    id: "long",
    name: text.long,
    kind: "folder",
    children: [{ id: "long/id", name: `${text.unbroken}.ts`, kind: "file", status: "modified" }],
  },
]

export const LongNames: Story = {
  args: { nodes: longNodes, defaultExpanded: ["long"], selectedId: "long/id" },
  render: (args) => (
    <Narrow width={200}>
      <FileTree {...args} />
    </Narrow>
  ),
}

const rtlNodes: FileTreeNode[] = [
  {
    id: "r",
    name: "المهارات",
    kind: "folder",
    children: [{ id: "r/a", name: "تفعيل-العروض.ts", kind: "file", status: "modified" }],
  },
]

export const RightToLeft: Story = {
  args: { nodes: rtlNodes, defaultExpanded: ["r"], selectedId: "r/a" },
  render: (args) => (
    <div dir="rtl">
      <FileTree {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <FileTree {...args} />
    </LookGrid>
  ),
}
