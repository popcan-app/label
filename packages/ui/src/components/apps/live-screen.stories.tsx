import { LookGrid, Narrow, repeatedLandmarks, sampleApp, SampleScreen, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { StageOverlay } from "../device/stage-overlay"
import { appStates } from "./app-state"
import { AgentPointer, LiveScreen } from "./live-screen"

const app = sampleApp("greenleaf")

const meta = {
  title: "Components/Apps/LiveScreen",
  component: LiveScreen,
  args: {
    app: app.name,
    state: "agent",
    onAction: fn(),
    children: (
      <>
        <SampleScreen paint={app.paint} title={app.name} />
        <AgentPointer x={0.4} y={0.45} />
      </>
    ),
  },
  argTypes: { state: { control: "select", options: appStates } },
} satisfies Meta<typeof LiveScreen>

export default meta
type Story = StoryObj<typeof meta>

const plain = <SampleScreen paint={app.paint} title={app.name} />

export const AgentInUse: Story = {}

export const NeedsYou: Story = { args: { state: "needs-you", children: plain } }

export const YouInUse: Story = { args: { state: "you", agentWaiting: true, children: plain } }

export const AllStates: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(15rem,100%),1fr))] gap-6">
      {appStates.map((state) => (
        <LiveScreen key={state} {...args} state={state}>
          {plain}
        </LiveScreen>
      ))}
    </div>
  ),
}

export const Landscape: Story = { args: { aspectRatio: 20 / 9, children: plain } }

export const Loading: Story = {
  args: {
    state: "ready",
    children: null,
    overlay: <StageOverlay state="connecting" />,
    disabledReason: "The picture is on its way",
  },
}

export const LostPicture: Story = {
  args: {
    children: null,
    overlay: <StageOverlay state="failed" error="The phone stopped sending its picture" onRetry={fn()} />,
  },
}

export const Pending: Story = { args: { pending: true } }

export const Disabled: Story = { args: { state: "off", children: plain, disabledReason: "Your role can only look" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <LiveScreen {...args} status={text.long} disabledReason={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LiveScreen {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LiveScreen {...args} />
    </LookGrid>
  ),
}
