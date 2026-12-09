import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { StageFlow, type StageFlowStage } from "./stage-flow"

const parcel: StageFlowStage[] = [
  { id: "packed", label: "Packed", value: "4", description: "Boxes sealed and labelled in the warehouse." },
  {
    id: "transit",
    label: "In transit",
    value: "2 parcels",
    description: "On the morning truck. They arrive together.",
    tone: "primary",
  },
  {
    id: "delivered",
    label: "Delivered",
    value: "Parcel 7",
    description: "Signed for today 13:49 at the front desk.",
    tone: "ok",
  },
]

const meta = {
  title: "Components/StageFlow",
  component: StageFlow,
  args: { stages: parcel, current: 1, label: "Delivery stages" },
} satisfies Meta<typeof StageFlow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoCurrent: Story = { args: { current: undefined } }

export const Unnumbered: Story = { args: { numbered: false } }

export const Tones: Story = {
  args: {
    stages: [
      { id: "draft", label: "Draft", value: "3", tone: "neutral" },
      { id: "review", label: "In review", value: "1", tone: "agent" },
      { id: "blocked", label: "Blocked", value: "2", tone: "warn", description: "Waiting for a signature." },
      { id: "failed", label: "Bounced", value: "1", tone: "danger" },
      { id: "sent", label: "Sent", value: "1,204", tone: "ok" },
    ],
    current: undefined,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <StageFlow
        {...args}
        stages={[
          { id: "long", label: text.long, value: text.unbroken, description: text.long },
          { id: "short", label: text.short, value: "0" },
        ]}
      />
    </Narrow>
  ),
}

export const Many: Story = {
  args: {
    stages: many(8, (index) => ({ id: `s${index}`, label: `Stage ${index + 1}`, value: String(index * 3) })),
    current: 4,
  },
}

export const Empty: Story = { args: { stages: [] } }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StageFlow {...args} />
    </LookGrid>
  ),
}
