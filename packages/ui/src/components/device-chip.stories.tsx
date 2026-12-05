import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone, Tablet } from "lucide-react"
import { fn } from "storybook/test"
import { DeviceChip } from "./device-chip"

const phoneIcon = <Smartphone />
const tabletIcon = <Tablet />

const meta = {
  title: "Components/DeviceChip",
  component: DeviceChip,
  args: { name: "Tablet 11″", icon: tabletIcon, onClick: fn() },
} satisfies Meta<typeof DeviceChip>

export default meta
type Story = StoryObj<typeof meta>

export const Installed: Story = {}

export const NotInstalled: Story = { args: { installed: false } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <div className="flex flex-wrap gap-1.5">
        <DeviceChip {...args} name={text.unbroken} />
        <DeviceChip {...args} name={text.long} installed={false} />
      </div>
    </Narrow>
  ),
}

export const ManyDevices: Story = {
  render: (args) => (
    <div className="flex w-96 flex-wrap gap-1.5">
      {many(12, (index) => (
        <DeviceChip key={index} {...args} name={`Phone ${index + 1}`} icon={phoneIcon} installed={index % 3 !== 0} />
      ))}
    </div>
  ),
}

export const NoDevices: Story = {
  render: () => <p className="text-sm text-muted-foreground">No other devices</p>,
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="flex flex-wrap gap-1.5">
      <DeviceChip {...args} name="الجهاز اللوحي" />
      <DeviceChip {...args} name="الهاتف" installed={false} installLabel={(name) => `ثبّت على ${name}`} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="flex flex-wrap gap-1.5">
        <DeviceChip {...args} />
        <DeviceChip {...args} installed={false} />
      </div>
    </LookGrid>
  ),
}
