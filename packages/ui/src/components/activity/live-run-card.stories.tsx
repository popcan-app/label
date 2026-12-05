import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { AppIcon } from "../launcher/app-icon"
import { LiveRunCard, type LiveRunStep } from "./live-run-card"

const steps: LiveRunStep[] = [
  { id: "1", label: "Opening Greenleaf Market", detail: "launch app=Greenleaf" },
  { id: "2", label: "Found 7 promotions on Offers", detail: 'tap text="Offers"' },
  { id: "3", label: "Activating ‘Double points on dairy’", detail: "tap id=promo_dairy" },
  { id: "4", label: "6 of 7 activated, 1 needs a code", detail: 'tap ×5 text="Activate"' },
  { id: "5", label: "Opening the loyalty card", detail: 'tap text="Card"' },
  { id: "6", label: "Saving the barcode to Notewise", detail: "share to=Notewise" },
  { id: "7", label: "Done: 6 promos, barcode saved", detail: "finish" },
]

const app = { name: "Greenleaf Market", icon: <AppIcon name="Greenleaf Market" color="green" size="sm" /> }

const meta = {
  title: "Components/Activity/LiveRunCard",
  component: LiveRunCard,
  args: {
    skill: "Greenleaf: activate promos",
    agent: "Claude via MCP",
    device: "Pixel-ish 6.1″",
    app,
    steps: steps.slice(0, 5),
    totalSteps: 7,
    onWatch: fn(),
  },
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof LiveRunCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OneStep: Story = { args: { steps: steps.slice(0, 1) } }

export const ManySteps: Story = { args: { steps: steps.slice(0, 6), maxSteps: 3 } }

export const TextApp: Story = { args: { app: { name: "Greenleaf Market" } } }

export const Done: Story = { args: { steps, status: "done" } }

export const Failed: Story = { args: { steps: steps.slice(0, 4), status: "failed" } }

export const Stopped: Story = { args: { steps: steps.slice(0, 2), status: "stopped" } }

export const WithStop: Story = { args: { onStop: fn() } }

export const Stopping: Story = { args: { onStop: fn(), stopping: true } }

export const UnknownTotal: Story = { args: { totalSteps: undefined, app: undefined } }

export const ZeroSteps: Story = { args: { steps: [] } }

export const NoActions: Story = { args: { onWatch: undefined, onStop: undefined } }

function Advancing() {
  const [reached, setReached] = useState(2)
  const done = reached >= steps.length
  return (
    <div className="grid gap-2">
      <LiveRunCard
        skill="Greenleaf: activate promos"
        agent="Claude via MCP"
        device="Pixel-ish 6.1″"
        app={app}
        steps={steps.slice(0, reached)}
        totalSteps={steps.length}
        status={done ? "done" : "live"}
        onWatch={fn()}
        onStop={fn()}
      />
      <Button size="sm" onClick={() => setReached(done ? 1 : reached + 1)}>
        {done ? "Restart" : "Next step"}
      </Button>
    </div>
  )
}

export const AutoScroll: Story = { render: () => <Advancing /> }

const longSteps: LiveRunStep[] = [
  { id: "a", label: text.long, detail: text.unbroken },
  { id: "b", label: text.unbroken, detail: text.unbroken },
]
const longApp = { name: text.unbroken, icon: <AppIcon name="Long" size="sm" /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <LiveRunCard
        {...args}
        skill={text.long}
        agent={text.unbroken}
        device={text.long}
        app={longApp}
        steps={longSteps}
      />
    </Narrow>
  ),
}

const rtlSteps: LiveRunStep[] = [
  { id: "1", label: "فتح المتجر", detail: "launch app=Greenleaf" },
  { id: "2", label: "تفعيل العروض", detail: 'tap text="Offers"' },
]
const rtlApp = { name: "المتجر" }
const rtlLabels = { live: "مباشر" }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LiveRunCard
        {...args}
        skill="تفعيل العروض"
        agent="الوكيل"
        device="الهاتف"
        app={rtlApp}
        appPrefix="في"
        steps={rtlSteps}
        statusLabels={rtlLabels}
        watchLabel="مشاهدة"
        stopLabel="إيقاف"
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LiveRunCard {...args} />
    </LookGrid>
  ),
}
