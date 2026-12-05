import { LookGrid } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { AppIcon } from "../launcher/app-icon"
import type { AppColor } from "../launcher/tint"
import { LiveRunCard, type LiveRunStep } from "./live-run-card"
import { LiveRunStack } from "./live-run-stack"

const steps: LiveRunStep[] = [
  { id: "1", label: "Opening Parcelo", detail: "launch app=Parcelo" },
  { id: "2", label: "Reading 3 active parcels", detail: "read list=parcels" },
]

const runs: { skill: string; agent: string; device: string; app: string; color: AppColor }[] = [
  {
    skill: "Greenleaf: activate promos",
    agent: "Claude via MCP",
    device: "Pixel-ish 6.1″",
    app: "Greenleaf Market",
    color: "green",
  },
  { skill: "Parcelo: track parcels", agent: "Built-in agent", device: "Daily", app: "Parcelo", color: "amber" },
  { skill: "Bankly: monthly statement", agent: "Built-in agent", device: "Tablet 11″", app: "Bankly", color: "teal" },
  {
    skill: "RailGo: check tomorrow's train",
    agent: "Claude via MCP",
    device: "Daily",
    app: "RailGo",
    color: "emerald",
  },
]

const icons = runs.map((run) => <AppIcon key={run.app} name={run.app} color={run.color} size="sm" />)

const cards = runs.map((run, index) => (
  <LiveRunCard
    key={run.skill}
    skill={run.skill}
    agent={run.agent}
    device={run.device}
    app={{ name: run.app, icon: icons[index] }}
    steps={steps}
    totalSteps={5}
    onWatch={fn()}
  />
))

const preview = <>{icons.slice(1)}</>

const meta = {
  title: "Components/Activity/LiveRunStack",
  component: LiveRunStack,
  args: { onExpandedChange: fn(), children: cards },
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof LiveRunStack>

export default meta
type Story = StoryObj<typeof meta>

export const Collapsed: Story = { args: { preview } }

export const NoPreview: Story = {}

export const Expanded: Story = { args: { defaultExpanded: true } }

export const CappedWhenExpanded: Story = { args: { defaultExpanded: true, maxItems: 2 } }

export const Two: Story = { args: { children: cards.slice(0, 2) } }

export const StackFromTwo: Story = { args: { children: cards.slice(0, 2), minStacked: 2 } }

export const Single: Story = { args: { children: cards[0] } }

export const Zero: Story = { args: { children: [] } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LiveRunStack {...args} preview={preview} moreLabel={(count) => `${count} أخرى`} />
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
