import { LookGrid, many } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { LiveRunCard, type LiveRunStep } from "./live-run-card"
import { LiveRunStack } from "./live-run-stack"

const steps: LiveRunStep[] = [
  { id: "1", label: "Opening Parcelo", detail: "launch app=Parcelo" },
  { id: "2", label: "Reading 3 active parcels", detail: "read list=parcels" },
]

const runs = [
  { skill: "Greenleaf: activate promos", agent: "Claude via MCP", device: "Pixel-ish 6.1″" },
  { skill: "Parcelo: track parcels", agent: "Built-in agent", device: "Daily" },
  { skill: "Bankly: monthly statement", agent: "Built-in agent", device: "Tablet 11″" },
  { skill: "RailGo: check tomorrow's train", agent: "Claude via MCP", device: "Daily" },
]

const cards = runs.map((run) => (
  <LiveRunCard key={run.skill} {...run} steps={steps} totalSteps={5} onWatch={fn()} onStop={fn()} />
))

const preview = (
  <span className="flex -space-x-1.5 rtl:space-x-reverse">
    {many(3, (index) => (
      <span key={index} className="size-4 rounded-xs bg-agent shadow-indicator" />
    ))}
  </span>
)

const meta = {
  title: "Components/Activity/LiveRunStack",
  component: LiveRunStack,
  args: { onExpandedChange: fn(), children: cards },
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof LiveRunStack>

export default meta
type Story = StoryObj<typeof meta>

export const Collapsed: Story = {}

export const WithPreview: Story = { args: { preview } }

export const Expanded: Story = { args: { defaultExpanded: true } }

export const CappedWhenExpanded: Story = { args: { defaultExpanded: true, maxItems: 2 } }

export const Single: Story = { args: { children: cards[0] } }

export const Zero: Story = { args: { children: [] } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LiveRunStack {...args} moreLabel={(count) => `${count} أخرى`} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LiveRunStack {...args} />
    </LookGrid>
  ),
}
