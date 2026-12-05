import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Leaf } from "lucide-react"
import { fn } from "storybook/test"
import { DatabaseStack, DatabaseStackGrid } from "./database-stack"

const leaf = <Leaf className="text-ok" />
const bot = <Bot className="text-agent" />

const meta = {
  title: "Components/DataBrowser/DatabaseStack",
  component: DatabaseStack,
  args: {
    name: "Greenleaf",
    description: "app.example.greenleaf",
    icon: leaf,
    files: [
      { name: "greenleaf.db", size: "2.1 MB" },
      { name: "offers_cache.db", size: "412 KB" },
      { name: "analytics.db", size: "96 KB" },
    ],
    onClick: fn(),
  },
  decorators: [(Story) => <div className="w-64 pt-4">{Story()}</div>],
} satisfies Meta<typeof DatabaseStack>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = { args: { selected: true } }

export const OneFile: Story = { args: { files: [{ name: "notes.db", size: "880 KB" }] } }

export const ManyFiles: Story = {
  args: {
    name: "Chatterly",
    files: many(6, (i) => ({ name: `chatterly_${i}.db`, size: `${i + 1}.2 MB` })),
  },
}

export const ZeroFiles: Story = { args: { files: [] } }

export const Disabled: Story = { args: { disabled: true } }

export const AgentOwner: Story = {
  args: {
    name: "Track parcels and remind me",
    description: "AI task · Built-in agent",
    icon: bot,
    files: [
      { name: "parcels.db", size: "184 KB" },
      { name: "carriers_cache.db", size: "36 KB" },
    ],
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <DatabaseStack
        {...args}
        name={text.long}
        description={text.unbroken}
        files={[{ name: `${text.unbroken}.db`, size: "12 KB" }]}
      />
    </Narrow>
  ),
}

export const Grid: Story = {
  decorators: [(Story) => <div className="w-full max-w-3xl pt-4">{Story()}</div>],
  render: (args) => (
    <DatabaseStackGrid role="group" aria-label="Phone databases">
      <DatabaseStack {...args} selected />
      <DatabaseStack {...args} name="Parcelo" files={args.files.slice(0, 2)} selected={false} />
      <DatabaseStack {...args} name="Notes" files={args.files.slice(0, 1)} selected={false} />
      <DatabaseStack
        {...args}
        name="Chatterly"
        files={many(6, (i) => ({ name: `chatterly_${i}.db` }))}
        selected={false}
      />
    </DatabaseStackGrid>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DatabaseStack {...args} name="الملاحظات" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="pt-4">
        <DatabaseStack {...args} selected />
      </div>
    </LookGrid>
  ),
}
