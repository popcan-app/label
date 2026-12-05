import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { LineSettings, type LineSettingsValue } from "./line-settings"

const value: LineSettingsValue = {
  label: "US number",
  forwarding: true,
  forwardTo: "phone",
  voicemail: true,
  sms: true,
}

const forwardOptions = [
  { value: "phone", label: "Phone 6.1″" },
  { value: "agent", label: "Built-in agent" },
  { value: "uk", label: "+44 7700 900456" },
]

const meta = {
  title: "Components/Comms/LineSettings",
  component: LineSettings,
  args: { title: "US number", number: "+1 555 0101", value, forwardOptions, onChange: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof LineSettings>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [state, setState] = useState(value)
  return (
    <LineSettings
      title="US number"
      number="+1 555 0101"
      value={state}
      onChange={setState}
      forwardOptions={forwardOptions}
      labelError={state.label.trim() === "" ? "Give the line a name" : undefined}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const SmsOnly: Story = { args: { voiceAvailable: false, value: { ...value, forwarding: false } } }

export const VoiceOnly: Story = { args: { smsAvailable: false, number: "alex@sip.example" } }

export const Invalid: Story = { args: { value: { ...value, label: "" }, labelError: "Give the line a name" } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={280}>
      <LineSettings {...args} number={text.unbroken} value={{ ...value, label: text.long }} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LineSettings {...args} labels={{ number: "الرقم", label: "الاسم", sms: "الرسائل" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LineSettings {...args} />
    </LookGrid>
  ),
}
