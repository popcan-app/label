import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { DeviceThumb } from "./device-thumb"

const shot =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 19'%3E%3Crect width='9' height='19' fill='slategray'/%3E%3Crect x='1' y='2' width='7' height='3' fill='silver'/%3E%3C/svg%3E"

const meta = {
  title: "Components/Device/DeviceThumb",
  component: DeviceThumb,
  args: { kind: "phone", state: "online", size: "md", label: "Pixel-ish 6.1″" },
} satisfies Meta<typeof DeviceThumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithScreenshot: Story = { args: { src: shot, size: "lg" } }

export const Tablet: Story = { args: { kind: "tablet", size: "lg", src: shot } }

export const Decorative: Story = { args: { label: undefined } }

export const States: Story = {
  render: (args) => (
    <Row>
      <DeviceThumb {...args} state="online" src={shot} />
      <DeviceThumb {...args} state="waking" src={shot} />
      <DeviceThumb {...args} state="sleeping" />
      <DeviceThumb {...args} state="asleep" src={shot} />
      <DeviceThumb {...args} state="failed" />
    </Row>
  ),
  args: { size: "lg" },
}

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <DeviceThumb {...args} size="sm" />
      <DeviceThumb {...args} size="md" />
      <DeviceThumb {...args} size="lg" />
      <DeviceThumb {...args} kind="tablet" size="sm" />
      <DeviceThumb {...args} kind="tablet" size="md" />
      <DeviceThumb {...args} kind="tablet" size="lg" />
    </Row>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Row>
        <DeviceThumb {...args} label="هاتف العمل" />
        <DeviceThumb {...args} kind="tablet" label="الجهاز اللوحي" />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <DeviceThumb {...args} src={shot} />
        <DeviceThumb {...args} state="asleep" />
        <DeviceThumb {...args} kind="tablet" state="failed" />
      </Row>
    </LookGrid>
  ),
}
