import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ActionForm } from "./action-form"
import type { ActionField } from "./action-form-values"

const fields: ActionField[] = [
  { kind: "text", name: "note", label: "Note for the courier", placeholder: "Leave at the door", required: true },
  { kind: "number", name: "tip", label: "Tip", unit: "€", description: "Paid in the app after delivery" },
  {
    kind: "select",
    name: "speed",
    label: "Delivery",
    options: [
      { value: "standard", label: "Standard" },
      { value: "fast", label: "Fast" },
      { value: "pickup", label: "Pickup" },
    ],
  },
  { kind: "switch", name: "notify", label: "Tell me when it arrives" },
]

const meta = {
  title: "Components/Widgets/ActionForm",
  component: ActionForm,
  args: { fields, onSubmit: fn(), onCancel: fn(), submitLabel: "Send to the agent" },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof ActionForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = { args: { defaultValues: { note: "Ring twice", tip: "2", speed: "fast", notify: true } } }

export const Invalid: Story = {
  args: {
    defaultValues: { tip: "lots" },
    errors: { note: "Write a note for the courier", tip: "Enter a number, like 2.50" },
  },
}

export const FormError: Story = { args: { formError: "The app closed before the order went through." } }

export const Submitting: Story = { args: { submitting: true } }

export const Disabled: Story = { args: { disabled: true, disabledReason: "The phone is asleep. Wake it to run this." } }

export const Multiline: Story = {
  args: { fields: [{ kind: "text", name: "message", label: "Message", multiline: true }], onCancel: undefined },
}

export const NoFields: Story = { args: { fields: [] } }

export const LongText: Story = {
  decorators: [(Story) => <Narrow width={240}>{Story()}</Narrow>],
  args: {
    fields: [
      { kind: "text", name: "a", label: text.long, description: text.unbroken },
      {
        kind: "select",
        name: "b",
        label: text.unbroken,
        options: [
          { value: "x", label: text.long },
          { value: "y", label: text.unbroken },
        ],
      },
      { kind: "switch", name: "c", label: text.long },
    ],
    errors: { a: text.long },
  },
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: {
    fields: [
      { kind: "text", name: "note", label: "ملاحظة" },
      { kind: "switch", name: "notify", label: "أخبرني عند الوصول" },
    ],
    submitLabel: "إرسال",
    cancelLabel: "إلغاء",
  },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ActionForm {...args} />
    </LookGrid>
  ),
}
