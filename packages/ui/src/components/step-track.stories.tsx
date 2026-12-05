import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { StepTrack, type StepTrackStep } from "./step-track"

const steps: StepTrackStep[] = [
  { id: "ordered", label: "Ordered" },
  { id: "shipped", label: "Shipped" },
  { id: "depot", label: "At depot" },
  { id: "out", label: "Out for delivery" },
  { id: "done", label: "Delivered" },
]

const meta = {
  title: "Components/StepTrack",
  component: StepTrack,
  args: { steps, current: 3, label: "Delivery progress" },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof StepTrack>

export default meta
type Story = StoryObj<typeof meta>

export const Bars: Story = {}

export const Dots: Story = { args: { variant: "dots" } }

export const FirstStep: Story = { args: { current: 0 } }

export const Complete: Story = { args: { current: 4, complete: true } }

export const NoSteps: Story = { args: { steps: [] } }

export const ManySteps: Story = {
  args: { steps: many(12, (index) => ({ id: String(index), label: `Hub ${index + 1}` })), current: 7 },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <StepTrack
        {...args}
        steps={[
          { id: "a", label: text.long },
          { id: "b", label: text.unbroken },
        ]}
        current={0}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StepTrack
        {...args}
        label="تقدم التوصيل"
        steps={[
          { id: "a", label: "تم الطلب" },
          { id: "b", label: "تم الشحن" },
          { id: "c", label: "في الطريق" },
        ]}
        current={1}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StepTrack {...args} />
    </LookGrid>
  ),
}
