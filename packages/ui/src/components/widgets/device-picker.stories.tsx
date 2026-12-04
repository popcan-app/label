import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Decorator, Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { DevicePicker, type PickableDevice } from "./device-picker"

const devices: PickableDevice[] = [
  { id: "pixel", name: "Pixel-ish 6.1″", state: "online", detail: "lab.example.test" },
  { id: "daily", name: "Daily phone", state: "asleep" },
  { id: "tablet", name: "Tablet 11″", state: "waking", kind: "tablet" },
  { id: "old", name: "Old phone", state: "failed", disabled: true, disabledReason: "The image failed to boot" },
]

const frame: Decorator = (Story) => <div className="w-80 max-w-full">{Story()}</div>

const meta = {
  title: "Components/Widgets/DevicePicker",
  component: DevicePicker,
  args: { devices, label: "Device", defaultValue: "pixel", onValueChange: fn() },
  decorators: [frame],
} satisfies Meta<typeof DevicePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NothingChosen: Story = { args: { defaultValue: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const Loading: Story = { args: { loading: true } }

export const Empty: Story = { args: { devices: [] } }

export const Many: Story = {
  args: {
    devices: many(60, (i) => ({ id: `d${i}`, name: `Phone ${i + 1}`, state: i % 3 === 0 ? "online" : "asleep" })),
    limit: 8,
    onShowMore: fn(),
  },
}

export const LongText: Story = {
  decorators: [(Story) => <Narrow width={220}>{Story()}</Narrow>],
  args: {
    devices: [
      { id: "long", name: text.long, state: "online", detail: text.unbroken },
      { id: "id", name: text.unbroken, state: "failed", disabled: true, disabledReason: text.long },
    ],
    defaultValue: "long",
  },
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: {
    dir: "rtl",
    label: "الجهاز",
    devices: [
      { id: "a", name: "هاتف المختبر", state: "online", stateLabel: "متصل" },
      { id: "b", name: "الجهاز اللوحي", state: "asleep", kind: "tablet", stateLabel: "نائم" },
    ],
    defaultValue: "a",
  },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DevicePicker {...args} />
    </LookGrid>
  ),
}
