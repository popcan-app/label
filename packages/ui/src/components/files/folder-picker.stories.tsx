import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Archive, HardDrive, Smartphone } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { FolderPicker, type FolderPickerProps, type PickerFolder } from "./folder-picker"

const folders: PickerFolder[] = [
  { id: "phone", label: "Phone", hint: "23 GB free", icon: <Smartphone /> },
  {
    id: "big",
    label: "Big disk",
    hint: "2.1 TB free",
    icon: <HardDrive />,
    disabled: true,
    folders: [
      {
        id: "films",
        label: "Films",
        folders: [
          { id: "family", label: "Family videos" },
          {
            id: "winter",
            label: "The Long Winter",
            folders: [{ id: "none", label: "No folders here", plain: true, closed: true }],
          },
          { id: "more", label: "Show more", plain: true, closed: true, onPress: fn() },
        ],
      },
      { id: "downloads", label: "Downloads" },
    ],
  },
  { id: "backups", label: "old-backups", hint: "Does not answer", icon: <Archive />, disabled: true, closed: true },
]

function Demo({ selected: first, expanded: open, ...props }: FolderPickerProps) {
  const [selected, setSelected] = useState(first)
  const [expanded, setExpanded] = useState(open)
  return (
    <FolderPicker
      {...props}
      selected={selected}
      onSelect={setSelected}
      expanded={expanded}
      onExpandedChange={setExpanded}
    />
  )
}

const meta = {
  title: "Components/Files/FolderPicker",
  component: FolderPicker,
  args: {
    label: "Where to?",
    folders,
    selected: "films",
    onSelect: fn(),
    expanded: ["big", "films"],
    onExpandedChange: fn(),
  },
  render: (args) => <Demo {...args} />,
  decorators: [(Story) => <div className="w-90 max-w-full rounded-xl bg-background p-2">{Story()}</div>],
} satisfies Meta<typeof FolderPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const NothingChosen: Story = { args: { selected: null, expanded: [] } }
export const Disabled: Story = { args: { disabled: true } }
export const Loading: Story = {
  args: {
    folders: [{ id: "a", label: "Films", folders: [{ id: "wait", label: "Loading…", plain: true, closed: true }] }],
    expanded: ["a"],
    selected: "a",
  },
}
export const LongAndMany: Story = {
  args: {
    folders: [
      { id: "long", label: text.long, hint: text.long },
      { id: "word", label: text.unbroken },
      ...many(40, (i) => ({ id: `f${i}`, label: `Folder ${i + 1}` })),
    ],
  },
}
export const OnAPhone: Story = {
  render: (args) => (
    <Narrow>
      <Demo {...args} />
    </Narrow>
  ),
}
export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <Demo {...args} />
    </LookGrid>
  ),
}
