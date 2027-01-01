import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, Smartphone, Tablet } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { sampleRoots } from "@popcan/storybook-kit"
import { MoreMenu } from "../more-menu"
import { StorageTree, type StorageRoot, type StorageSelection } from "./storage-tree"

const icons: Record<string, StorageRoot["icon"]> = {
  shared: <Cloud />,
  phone: <Smartphone />,
  tablet: <Tablet />,
  daily: <Smartphone />,
}

const roots: StorageRoot[] = sampleRoots.map((root) => ({
  id: root.id,
  label: root.label,
  subtitle: root.subtitle,
  used: root.used,
  total: root.total,
  folders: root.folders,
  icon: icons[root.id],
  tone: root.id === "shared" ? "primary" : "muted",
}))

const meta = {
  title: "Components/Files/StorageTree",
  component: StorageTree,
  args: { label: "Storage", roots, selected: { rootId: "shared" }, onSelect: fn(), onExpandedChange: fn() },
  decorators: [(Story) => <div className="w-62.5 rounded-xl bg-background p-2">{Story()}</div>],
} satisfies Meta<typeof StorageTree>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function SelectingDemo() {
  const [selected, setSelected] = useState<StorageSelection>({ rootId: "phone", folderId: "download" })
  return <StorageTree label="Storage" roots={roots} selected={selected} onSelect={setSelected} />
}

export const Selecting: Story = { render: () => <SelectingDemo /> }

export const SystemFolders: Story = { args: { selected: { rootId: "phone" }, showSystem: true } }

export const NearlyFull: Story = { args: { selected: { rootId: "daily" } } }

export const Collapsed: Story = { args: { selected: null, defaultExpanded: [] } }

const longRoots: StorageRoot[] = [
  {
    id: "long",
    label: text.long,
    subtitle: text.unbroken,
    icon: icons.phone,
    used: 1,
    total: 2,
    folders: [
      { id: "u", name: text.unbroken },
      ...many(80, (index) => ({ id: `f${index}`, name: `Folder ${index + 1}` })),
    ],
  },
]

export const LongAndMany: Story = {
  args: { roots: longRoots, selected: { rootId: "long" }, maxFolders: 12 },
  render: (args) => (
    <Narrow width={200}>
      <StorageTree {...args} />
    </Narrow>
  ),
}

const placeRoots: StorageRoot[] = [
  { id: "phone", label: "Phone", icon: icons.phone, tone: "primary", used: 41, total: 64 },
  {
    id: "main",
    label: "Main disk",
    section: "On your server",
    used: 212,
    total: 480,
    folders: [
      { id: "documents", name: "Documents" },
      { id: "music", name: "Music" },
    ],
  },
  {
    id: "big",
    label: "Big disk",
    subtitle: "Not connected",
    section: "On your server",
    away: true,
    menu: <MoreMenu label="Menu of Big disk" />,
    folders: [{ id: "films", name: "Films", away: true, menu: <MoreMenu label="Menu of Films" /> }],
  },
  { id: "photos", label: "photos-files", subtitle: "Used by Photos", section: "Buckets" },
]

export const Places: Story = { args: { roots: placeRoots, selected: { rootId: "big", folderId: "films" } } }

export const Empty: Story = { args: { roots: [], selected: null } }

const rtlRoots: StorageRoot[] = [
  {
    id: "shared",
    label: "المجلد المشترك",
    subtitle: "متزامن مع كل الأجهزة",
    icon: icons.shared,
    used: 38,
    total: 200,
    folders: [{ id: "docs", name: "المستندات" }],
  },
]

export const RightToLeft: Story = {
  args: { roots: rtlRoots, selected: { rootId: "shared" } },
  render: (args) => (
    <div dir="rtl">
      <StorageTree {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StorageTree {...args} />
    </LookGrid>
  ),
}
