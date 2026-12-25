import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { DropdownMenuItem } from "../dropdown-menu"
import { ComposerPicker, type ComposerPickerProps } from "./composer-picker"

const icon = <Bot aria-hidden />
const agents = [
  { value: "built-in", label: "Built-in agent" },
  { value: "coding", label: "Coding assistant" },
  { value: "laptop", label: "Assistant on the laptop", disabled: true },
]

function Demo(props: ComposerPickerProps) {
  const [value, setValue] = useState(props.value)
  return <ComposerPicker {...props} value={value} onValueChange={setValue} />
}

const meta = {
  title: "Components/Agent/ComposerPicker",
  component: ComposerPicker,
  args: { icon, options: agents, value: "built-in", onValueChange: fn() },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof ComposerPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithSettings: Story = {
  args: { children: <DropdownMenuItem onSelect={fn()}>Settings, Agents</DropdownMenuItem> },
}

export const NothingChosen: Story = { args: { value: "" } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  args: { options: [{ value: "built-in", label: text.unbroken }] },
  render: (args) => (
    <Narrow width={180}>
      <Demo {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { label: "الوكيل", options: [{ value: "built-in", label: "الوكيل المدمج" }] },
  render: (args) => (
    <div dir="rtl">
      <Demo {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Demo {...args} />
    </LookGrid>
  ),
}
