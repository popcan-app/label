import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { GitPanel, type GitChange } from "./git-panel"

const changes: GitChange[] = [
  { path: "greenleaf/activate-promos.ts", status: "modified" },
  { path: "greenleaf/budget.ts", status: "added" },
  { path: "system/daily-backup.ts", status: "deleted" },
]

const meta = {
  title: "Components/Skills/GitPanel",
  component: GitPanel,
  args: {
    branch: "main",
    ahead: 1,
    changes,
    message: "Skip promos that need a coupon code",
    onMessageChange: fn(),
    onCommit: fn(),
    onPush: fn(),
    onOpenChange: fn(),
  },
  decorators: [(Story) => <div className="w-80 max-w-full">{Story()}</div>],
} satisfies Meta<typeof GitPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const demoCommit = fn()
const demoPush = fn()

function GitPanelDemo() {
  const [message, setMessage] = useState("")
  return (
    <GitPanel
      branch="main"
      ahead={2}
      behind={1}
      changes={changes}
      message={message}
      onMessageChange={setMessage}
      onCommit={demoCommit}
      onPush={demoPush}
    />
  )
}

export const Interactive: Story = { render: () => <GitPanelDemo /> }

export const NoMessage: Story = { args: { message: "" } }

export const Committing: Story = { args: { committing: true } }

export const Pushing: Story = { args: { changes: [], message: "", pushing: true } }

export const Clean: Story = { args: { changes: [], message: "", ahead: 0 } }

export const Disabled: Story = { args: { disabled: true } }

export const PushFailed: Story = {
  args: { error: "The skills repository rejected the push. Pull first, then push again." },
}

export const ManyCapped: Story = {
  args: {
    changes: many(60, (index) => ({
      path: `generated/skill-${index + 1}.ts`,
      status: index % 3 ? "modified" : "added",
    })),
    maxItems: 10,
  },
}

export const LongText: Story = {
  args: {
    branch: text.unbroken,
    changes: [{ path: `${text.long}/${text.unbroken}.ts`, status: "renamed" }],
    message: text.long,
  },
  render: (args) => (
    <Narrow width={220}>
      <GitPanel {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    message: "تخطي العروض",
    labels: { commit: "حفظ", push: "رفع", changes: "التغييرات" },
    syncText: (ahead) => `${ahead} للأمام`,
  },
  render: (args) => (
    <div dir="rtl">
      <GitPanel {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <GitPanel {...args} />
    </LookGrid>
  ),
}
