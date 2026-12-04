import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Calendar, GitBranch, Webhook } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { IntegrationSwitches, type IntegrationItem } from "./integration-switches"

const icons = { git: <GitBranch />, hook: <Webhook />, calendar: <Calendar /> }
const failing = (
  <Tag tone="warn" size="sm">
    2 failures
  </Tag>
)

const items: IntegrationItem[] = [
  {
    id: "git",
    label: "Push skills after every agent commit",
    description: "git@example.com:owner/skills.git",
    icon: icons.git,
    checked: true,
  },
  {
    id: "hook",
    label: "Webhooks",
    description: "Task failed, backup finished",
    icon: icons.hook,
    checked: true,
    status: failing,
  },
  {
    id: "ics",
    label: "Calendar feed",
    icon: icons.calendar,
    checked: false,
    disabled: true,
    disabledReason: "Create a calendar on a device first",
  },
]

const meta = {
  title: "Components/Auth/IntegrationSwitches",
  component: IntegrationSwitches,
  args: { title: "Integrations", items, onCheckedChange: fn() },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof IntegrationSwitches>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Pending: Story = { args: { pendingIds: ["git"] } }

export const Empty: Story = { args: { items: [], empty: "Nothing to connect yet." } }

export const Many: Story = {
  args: {
    maxItems: 10,
    items: many(30, (index) => ({ id: `i${index}`, label: `Integration ${index + 1}`, checked: index % 2 === 0 })),
  },
}

function InteractiveDemo() {
  const [state, setState] = useState(items)
  return (
    <IntegrationSwitches
      title="Integrations"
      items={state}
      onCheckedChange={(id, checked) =>
        setState((list) => list.map((item) => (item.id === id ? { ...item, checked } : item)))
      }
    />
  )
}

export const Interactive: Story = { render: () => <InteractiveDemo /> }

export const LongText: Story = {
  args: {
    title: text.long,
    items: [{ id: "long", label: text.long, description: text.unbroken, icon: icons.git, checked: true }],
  },
  render: (args) => (
    <Narrow width={240}>
      <IntegrationSwitches {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <IntegrationSwitches
        {...args}
        title="التكاملات"
        items={[{ id: "a", label: "خطافات الويب", checked: true, icon: icons.hook }]}
      />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <IntegrationSwitches {...args} />
    </LookGrid>
  ),
}
