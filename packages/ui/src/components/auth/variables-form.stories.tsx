import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import type { VariableEntry } from "./auth"
import { VariablesForm } from "./variables-form"

const variables: VariableEntry[] = [
  { id: "1", name: "SHOP_HOST", value: "shop.example.com" },
  { id: "2", name: "DELIVERY_ZIP", value: "10115" },
  { id: "3", name: "API_TOKEN", value: "test-token-value", secret: true },
]

const meta = {
  title: "Components/Auth/VariablesForm",
  component: VariablesForm,
  args: { variables, onVariablesChange: fn(), onAdd: fn(), onSubmit: fn() },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof VariablesForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Problems: Story = {
  args: {
    variables: [
      { id: "1", name: "HOST", value: "a.example" },
      { id: "2", name: "HOST", value: "b.example" },
      { id: "3", name: "lower-case", value: "x" },
      { id: "4", name: "", value: "value without a name" },
    ],
  },
}

export const Saving: Story = { args: { pending: true } }

export const Disabled: Story = { args: { disabled: true } }

export const WithError: Story = { args: { error: "Couldn't save. The server did not answer." } }

export const Empty: Story = { args: { variables: [], empty: "No variables yet. Skills read them by name." } }

export const AtLimit: Story = {
  args: {
    maxVariables: 12,
    variables: many(12, (index) => ({ id: `${index}`, name: `VAR_${index + 1}`, value: `${index}` })),
  },
}

let nextId = 100

function InteractiveDemo() {
  const [list, setList] = useState(variables)
  return (
    <VariablesForm
      variables={list}
      onVariablesChange={setList}
      onAdd={() => {
        nextId += 1
        setList((current) => [...current, { id: `n${nextId}`, name: "", value: "" }])
      }}
      onSubmit={fn()}
    />
  )
}

export const Interactive: Story = { render: () => <InteractiveDemo /> }

export const LongText: Story = {
  args: { variables: [{ id: "1", name: "A".repeat(64), value: text.unbroken }], error: text.long },
  render: (args) => (
    <Narrow width={260}>
      <VariablesForm {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <VariablesForm {...args} nameLabel="الاسم" valueLabel="القيمة" addLabel="إضافة متغير" saveLabel="حفظ" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <VariablesForm {...args} />
    </LookGrid>
  ),
}
