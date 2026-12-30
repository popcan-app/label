import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { ChoiceRows, type ChoiceRowsProps } from "./choice-rows"
import { Field } from "./field"

const options = [
  { value: "a", label: "Tomorrow, 18:00 to 20:00", note: "Free, you are at home by then", mark: "The agent's choice" },
  { value: "b", label: "Friday morning", note: "Free" },
  { value: "c", label: "Something else" },
]
const long = [
  { value: "a", label: text.long, note: text.unbroken, mark: "The agent's choice" },
  { value: "b", label: text.unbroken, note: text.long },
]

const meta = {
  title: "Components/ChoiceRows",
  component: ChoiceRows,
  args: { "aria-label": "Which delivery do you want?", options, values: [], onPick: fn() },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ChoiceRows>

export default meta
type Story = StoryObj<typeof meta>

function Demo(props: ChoiceRowsProps) {
  const [values, setValues] = useState(props.values)
  return (
    <ChoiceRows
      {...props}
      values={values}
      onPick={(value) =>
        setValues((all) =>
          !props.several ? [value] : all.includes(value) ? all.filter((v) => v !== value) : [...all, value],
        )
      }
    />
  )
}

export const Default: Story = { render: (args) => <Demo {...args} /> }

export const Several: Story = { args: { several: true, values: ["a", "b"] }, render: (args) => <Demo {...args} /> }

export const Disabled: Story = { args: { disabled: true, values: ["b"] } }

export const Empty: Story = { args: { options: [] } }

export const InField: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <Field label="Which delivery do you want?" error="Fill this in">
      <Demo {...args} />
    </Field>
  ),
}

export const LongText: Story = {
  args: { options: long },
  render: (args) => (
    <Narrow width={260}>
      <Demo {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    options: [
      { value: "a", label: "غدًا", note: "مجاني", mark: "اختيار الوكيل" },
      { value: "b", label: "الجمعة" },
    ],
  },
  render: (args) => (
    <div dir="rtl">
      <Demo {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { values: ["a"] },
  render: (args) => (
    <LookGrid>
      <Demo {...args} />
    </LookGrid>
  ),
}
