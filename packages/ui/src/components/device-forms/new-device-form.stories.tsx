import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { NewDeviceForm } from "./new-device-form"

const versions = [
  { value: "16", label: "Android 16" },
  { value: "15", label: "Android 15" },
]

const manyVersions = [
  { value: "16", label: "Android 16", description: "Newest image, recommended." },
  { value: "15", label: "Android 15" },
  { value: "14", label: "Android 14" },
  { value: "13", label: "Android 13", description: "Older apps only." },
  { value: "12", label: "Android 12", disabled: true, description: "Not available on this server." },
]

const meta = {
  title: "Components/DeviceForms/NewDeviceForm",
  component: NewDeviceForm,
  args: { versions, onSubmit: fn(), onCancel: fn(), onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof NewDeviceForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OneVersion: Story = {
  args: { versions: [{ value: "16", label: "Android 16" }] },
}

export const ManyVersions: Story = {
  args: { versions: manyVersions },
}

export const Invalid: Story = {
  args: {
    defaultValue: { name: "", mode: "on-demand", version: "16", economy: false },
    errors: { name: "Give the device a name.", form: "The server has no free slot. Stop a device and try again." },
  },
}

export const Pending: Story = {
  args: {
    pending: true,
    defaultValue: { name: "Work phone", mode: "always-on", version: "15", economy: true },
  },
}

export const NoCancel: Story = {
  args: { onCancel: undefined },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <NewDeviceForm
        {...args}
        defaultValue={{ name: text.unbroken, mode: "on-demand", version: "16", economy: false }}
        errors={{ name: text.long, form: text.unbroken }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NewDeviceForm
        {...args}
        defaultValue={{ name: "هاتف العمل", mode: "on-demand", version: "16", economy: false }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NewDeviceForm {...args} />
    </LookGrid>
  ),
}
