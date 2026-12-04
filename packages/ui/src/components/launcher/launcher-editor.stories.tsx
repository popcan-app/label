import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { LauncherEditor } from "./launcher-editor"
import type { LauncherSection } from "./launcher-order"

const sections: LauncherSection[] = [
  {
    id: "pinned",
    title: "Pinned",
    apps: [
      { id: "market", name: "Greenleaf Market" },
      { id: "parcelo", name: "Parcelo" },
    ],
  },
  {
    id: "all",
    title: "All apps",
    apps: [
      { id: "bankly", name: "Bankly" },
      { id: "secret", name: "Hidden helper", hidden: true },
      { id: "notes", name: "Notes" },
    ],
  },
  { id: "work", title: "Work", apps: [] },
]

const meta = {
  title: "Components/Launcher/LauncherEditor",
  component: LauncherEditor,
  args: { label: "Arrange apps", value: sections, onChange: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof LauncherEditor>

export default meta
type Story = StoryObj<typeof meta>

function EditorDemo({ initial }: { initial: readonly LauncherSection[] }) {
  const [value, setValue] = useState(initial)
  return <LauncherEditor label="Arrange apps" value={value} onChange={setValue} />
}

const longSections: LauncherSection[] = [
  {
    id: "long",
    title: text.long,
    apps: [
      { id: "long", name: text.long },
      { id: "unbroken", name: text.unbroken, hidden: true },
    ],
  },
]

const manySections: LauncherSection[] = [
  { id: "many", title: "All apps", apps: many(80, (i) => ({ id: `app-${i}`, name: `App ${i + 1}` })) },
]

const rtlSections: LauncherSection[] = [
  {
    id: "rtl",
    title: "التطبيقات",
    apps: [
      { id: "notes", name: "الملاحظات" },
      { id: "maps", name: "الخرائط", hidden: true },
    ],
  },
]

export const Default: Story = {}

export const Interactive: Story = {
  render: () => <EditorDemo initial={sections} />,
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const Empty: Story = {
  args: { value: [{ id: "empty", title: "Pinned", apps: [] }] },
}

export const NoSections: Story = {
  args: { value: [] },
}

export const ManyCapped: Story = {
  args: { value: manySections, maxItems: 20 },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <LauncherEditor {...args} value={longSections} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LauncherEditor {...args} label="ترتيب التطبيقات" value={rtlSections} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LauncherEditor {...args} value={sections.slice(0, 1)} />
    </LookGrid>
  ),
}
