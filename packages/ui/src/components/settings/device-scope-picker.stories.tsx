import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DeviceScopePicker } from "./device-scope-picker"
import type { DeviceScope } from "./settings"

const devices = [
  { id: "d1", name: "Work phone", description: "Android 16 · running" },
  { id: "d2", name: "Tablet 11″", description: "Asleep" },
  { id: "d3", name: "Old phone", description: "Removed", disabled: true },
]

const meta = {
  title: "Components/Settings/DeviceScopePicker",
  component: DeviceScopePicker,
  args: { label: "Devices", devices, onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof DeviceScopePicker>

export default meta
type Story = StoryObj<typeof meta>

export const AllDevices: Story = {}

export const ChosenDevices: Story = { args: { defaultValue: { mode: "some", ids: ["d1"] } } }

export const Invalid: Story = {
  args: { defaultValue: { mode: "some", ids: [] }, error: "Choose at least one device." },
}

export const Disabled: Story = { args: { disabled: true, defaultValue: { mode: "some", ids: ["d2"] } } }

export const NoDevices: Story = { args: { devices: [], defaultValue: { mode: "some", ids: [] } } }

export const ManyDevices: Story = {
  args: {
    devices: many(150, (index) => ({ id: `d${index}`, name: `Device ${index + 1}` })),
    defaultValue: { mode: "some", ids: ["d0", "d4"] },
    maxItems: 50,
  },
}

function Controlled() {
  const [scope, setScope] = useState<DeviceScope>({ mode: "all" })
  return <DeviceScopePicker label="Devices" devices={devices} value={scope} onValueChange={setScope} />
}

export const Interactive: Story = { render: () => <Controlled /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <DeviceScopePicker
        {...args}
        label={text.long}
        devices={[
          { id: "a", name: text.unbroken, description: text.long },
          { id: "b", name: text.long },
        ]}
        defaultValue={{ mode: "some", ids: ["a"] }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DeviceScopePicker
        {...args}
        label="الأجهزة"
        devices={[{ id: "a", name: "هاتف العمل" }]}
        defaultValue={{ mode: "some", ids: ["a"] }}
        text={{ all: "كل الأجهزة", some: "أجهزة مختارة" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DeviceScopePicker {...args} defaultValue={{ mode: "some", ids: ["d1"] }} />
    </LookGrid>
  ),
}
