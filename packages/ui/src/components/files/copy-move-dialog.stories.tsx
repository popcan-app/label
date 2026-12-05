import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, FolderInput, Smartphone, Tablet } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { CopyMoveDialog, type ConflictPolicy } from "./copy-move-dialog"
import { sampleRoots } from "@popcan/storybook-kit"
import type { StorageRoot, StorageSelection } from "./storage-tree"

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

const moveTrigger = (
  <Button>
    <FolderInput aria-hidden />
    Move to…
  </Button>
)

const copyTrigger = <Button>Copy to…</Button>

const labels = {
  title: (mode: "copy" | "move", count: number) => (mode === "copy" ? `Copy ${count} items` : `Move ${count} items`),
  destination: "Destination",
  noDestination: "Choose a folder.",
  sameFolder: "The items are already in this folder.",
  to: (path: string) => `To ${path}`,
  conflicts: (count: number) => `${count} items have the same name as ones already there.`,
  keepBoth: "Keep both",
  keepBothDescription: "Add a number to the new name",
  replace: "Replace",
  replaceDescription: "Overwrite what is there",
  skip: "Skip",
  skipDescription: "Leave those items out",
  confirm: (mode: "copy" | "move") => (mode === "copy" ? "Copy" : "Move"),
  retry: "Try again",
  cancel: "Cancel",
  progress: (mode: "copy" | "move") => (mode === "copy" ? "Copying" : "Moving"),
  errorTitle: "Couldn't finish",
}

const meta = {
  title: "Components/Files/CopyMoveDialog",
  component: CopyMoveDialog,
  args: {
    defaultOpen: true,
    mode: "copy",
    itemCount: 3,
    itemName: "trip-plan.txt, statement-2026-11.pdf and 1 more",
    roots,
    source: { rootId: "shared" },
    defaultDestination: { rootId: "phone", folderId: "download" },
    onConfirm: fn(),
    onCancel: fn(),
    onOpenChange: fn(),
    onDestinationChange: fn(),
    onConflictPolicyChange: fn(),
    labels,
  },
} satisfies Meta<typeof CopyMoveDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Copy: Story = {}

export const Move: Story = { args: { mode: "move" } }

export const NoDestination: Story = { args: { defaultDestination: null } }

export const SameFolder: Story = { args: { mode: "move", defaultDestination: { rootId: "shared" } } }

export const NameConflicts: Story = { args: { conflicts: 2 } }

export const Working: Story = { args: { working: true, progress: 0.42, progressText: "2 of 3 · 4.1 MB of 9.8 MB" } }

export const WorkingUnknownSize: Story = { args: { working: true, progress: null } }

export const Failed: Story = { args: { error: "Phone 6.1″ ran out of space. Free 120 MB and try again." } }

export const LongNames: Story = {
  args: {
    itemCount: 1,
    itemName: `${text.unbroken}.pdf`,
    roots: [
      ...roots,
      {
        id: "long",
        label: text.long,
        subtitle: text.unbroken,
        folders: many(80, (index) => ({ id: `f${index}`, name: `${text.unbroken}-${index}` })),
      },
    ],
    defaultDestination: { rootId: "long", folderId: "f3" },
  },
}

export const NoRoots: Story = { args: { roots: [], defaultDestination: null } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CopyMoveDialog {...args} itemName="خطة الرحلة.txt" conflicts={1} />
    </div>
  ),
}

function TransferDemo() {
  const [open, setOpen] = useState(false)
  const [destination, setDestination] = useState<StorageSelection | null>(null)
  const [policy, setPolicy] = useState<ConflictPolicy>("keep-both")
  return (
    <CopyMoveDialog
      open={open}
      onOpenChange={setOpen}
      trigger={moveTrigger}
      mode="move"
      itemCount={2}
      roots={roots}
      source={{ rootId: "shared" }}
      destination={destination}
      onDestinationChange={setDestination}
      conflicts={destination?.folderId === "download" ? 1 : 0}
      conflictPolicy={policy}
      onConflictPolicyChange={setPolicy}
      labels={labels}
      onConfirm={() => setOpen(false)}
    />
  )
}

export const Interactive: Story = { args: { defaultOpen: false }, render: () => <TransferDemo /> }

export const AllLooks: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <LookGrid>
      <CopyMoveDialog {...args} trigger={copyTrigger} conflicts={1} />
    </LookGrid>
  ),
}
