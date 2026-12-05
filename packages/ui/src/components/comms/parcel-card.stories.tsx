import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ParcelCard, type ParcelStep } from "./parcel-card"

const steps: ParcelStep[] = [
  { id: "label", label: "Label made", time: "Dec 2" },
  { id: "transit", label: "In transit", time: "Dec 3" },
  { id: "out", label: "Out for delivery", time: "Today 08:10" },
  { id: "done", label: "Delivered" },
]

const meta = {
  title: "Components/Comms/ParcelCard",
  component: ParcelCard,
  args: {
    carrier: "Parcelo",
    trackingId: "EX-2041",
    steps,
    currentStep: 2,
    eta: "Arrives today 16:00–18:00",
    actions: (
      <Button size="sm" onClick={fn()}>
        Open
      </Button>
    ),
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof ParcelCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Delivered: Story = { args: { status: "delivered", currentStep: 3, eta: "Delivered 15:42" } }

export const Problem: Story = { args: { status: "problem", currentStep: 1, eta: "Held at customs" } }

export const NoSteps: Story = { args: { steps: [], currentStep: 0 } }

export const ManySteps: Story = {
  args: { steps: many(12, (index) => ({ id: String(index), label: `Hub ${index + 1}` })), currentStep: 7 },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <ParcelCard {...args} carrier={text.long} trackingId={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ParcelCard {...args} carrier="بارسيلو" eta="يصل اليوم" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ParcelCard {...args} />
    </LookGrid>
  ),
}
