import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Database } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { DataDropTarget } from "./data-drop-target"

const databaseIcon = <Database />

const meta = {
  title: "Components/DataBrowser/DataDropTarget",
  component: DataDropTarget,
  args: {
    onFiles: fn(),
    title: "Drop a database to add it",
    description: "SQLite files up to 200 MB",
    maxSize: 200 * 1024 * 1024,
    children: <Empty icon={databaseIcon} title="No databases yet" description="Drop a SQLite file anywhere here." />,
  },
  decorators: [(Story) => <div className="h-72 max-w-xl rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof DataDropTarget>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

function DropDemo() {
  const [note, setNote] = useState("Nothing dropped yet.")
  return (
    <DataDropTarget
      className="h-full"
      title="Drop a database to add it"
      description="SQLite files up to 200 MB"
      maxSize={200 * 1024 * 1024}
      onFiles={(accepted, rejected) =>
        setNote(
          accepted[0]
            ? `Added ${accepted[0].name}`
            : rejected[0]
              ? `${rejected[0].file.name} is not a SQLite file`
              : "Nothing dropped yet.",
        )
      }
    >
      <p aria-live="polite" className="p-4 text-sm text-muted-foreground">
        {note}
      </p>
    </DataDropTarget>
  )
}

export const Interactive: Story = { render: () => <DropDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <DataDropTarget {...args} title={text.long} description={text.unbroken}>
        <p className="p-2 text-sm [overflow-wrap:anywhere]">{text.unbroken}</p>
      </DataDropTarget>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="h-full">
      <DataDropTarget {...args} title="أفلت قاعدة بيانات لإضافتها" className="h-full" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DataDropTarget {...args} />
    </LookGrid>
  ),
}
