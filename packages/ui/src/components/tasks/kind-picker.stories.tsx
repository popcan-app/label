import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Decorator, Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Field } from "../field"
import { KindPicker } from "./kind-picker"

const descriptions = {
  script: "Runs a skill. No model, no tokens.",
  agent: "Follows instructions, decides steps, asks for approvals.",
}

const frame: Decorator = (Story) => <div className="max-w-md">{Story()}</div>

const meta = {
  title: "Components/Tasks/KindPicker",
  component: KindPicker,
  args: { "aria-label": "Kind", defaultValue: "script", descriptions, onValueChange: fn() },
  decorators: [frame],
} satisfies Meta<typeof KindPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Agent: Story = { args: { defaultValue: "agent" } }

export const NoDescriptions: Story = { args: { descriptions: undefined } }

export const AgentUnavailable: Story = { args: { disabledKinds: ["agent"] } }

export const Disabled: Story = { args: { disabled: true } }

export const InField: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <Field label="Kind" error="Choose what runs this task.">
      <KindPicker {...args} defaultValue={undefined} />
    </Field>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <KindPicker
        {...args}
        labels={{ script: text.unbroken, agent: text.long }}
        descriptions={{ script: text.long, agent: text.unbroken }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <KindPicker
        {...args}
        labels={{ script: "نص برمجي", agent: "وكيل ذكي" }}
        descriptions={{ script: "بدون نموذج", agent: "يتبع التعليمات" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <KindPicker {...args} />
    </LookGrid>
  ),
}
