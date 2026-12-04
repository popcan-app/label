import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { Empty } from "../empty"
import { LauncherGrid } from "./launcher-grid"
import type { LauncherSection } from "./launcher-order"

const sections: LauncherSection[] = [
  {
    id: "pinned",
    title: "Pinned",
    apps: [
      { id: "market", name: "Greenleaf Market", running: true, activity: { label: "Agent", tone: "agent" } },
      { id: "parcelo", name: "Parcelo", running: true },
      { id: "chatter", name: "Chatter" },
      { id: "notes", name: "Notes" },
    ],
  },
  {
    id: "all",
    title: "All apps",
    apps: [
      { id: "bankly", name: "Bankly", blocked: true },
      { id: "keystone", name: "Keystone", system: true },
      { id: "files", name: "Files", system: true },
      { id: "trailmap", name: "Trailmap", activity: { label: "Script", tone: "primary" }, running: true },
      { id: "secret", name: "Hidden helper", hidden: true },
      { id: "settings", name: "Settings", system: true },
    ],
  },
]

const meta = {
  title: "Components/Launcher/LauncherGrid",
  component: LauncherGrid,
  args: {
    label: "Apps on Pixel-ish 6.1″",
    sections,
    onOpen: fn(),
    onStop: fn(),
    onUninstall: fn(),
    onBlockedChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof LauncherGrid>

export default meta
type Story = StoryObj<typeof meta>

const emptyState = (
  <Empty
    title="No apps on this device"
    description="Install one to see it here."
    action={<Button size="sm">Install</Button>}
  />
)

const manySections: LauncherSection[] = [
  { id: "many", title: "All apps", apps: many(300, (i) => ({ id: `app-${i}`, name: `App ${i + 1}` })) },
]

const longSections: LauncherSection[] = [
  {
    id: "long",
    title: text.long,
    apps: [
      { id: "long", name: text.long, activity: { label: text.long, tone: "agent" }, running: true },
      { id: "unbroken", name: text.unbroken },
      { id: "short", name: "A" },
    ],
  },
]

const hostileSections: LauncherSection[] = [
  {
    id: "hostile",
    title: "<script>alert(1)</script>",
    apps: [
      { id: "bidi", name: "‮gnp.exe" },
      { id: "markup", name: "<img src=x onerror=alert(1)>" },
      { id: "control", name: "tab\tand\u0007bell" },
    ],
  },
]

const rtlSections: LauncherSection[] = [
  {
    id: "rtl",
    title: "التطبيقات",
    apps: [
      { id: "notes", name: "الملاحظات", running: true },
      { id: "maps", name: "الخرائط" },
      { id: "files", name: "الملفات" },
    ],
  },
]

export const Default: Story = {}

export const OpenOnly: Story = {
  args: { onStop: undefined, onUninstall: undefined, onBlockedChange: undefined },
}

export const Loading: Story = {
  args: { loading: true },
}

export const EmptyDefault: Story = {
  args: { sections: [] },
}

export const EmptyCustom: Story = {
  args: { sections: [], empty: emptyState },
}

export const CappedWithShowAll: Story = {
  args: { sections: manySections, maxTiles: 24, onShowAll: fn() },
}

export const CappedNoAction: Story = {
  args: { sections: manySections, maxTiles: 12 },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <LauncherGrid {...args} sections={longSections} />
    </Narrow>
  ),
}

export const HostileText: Story = {
  args: { sections: hostileSections },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LauncherGrid {...args} label="التطبيقات" sections={rtlSections} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LauncherGrid {...args} sections={sections.slice(0, 1)} />
    </LookGrid>
  ),
}
