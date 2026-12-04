import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { StatusDot } from "./status-dot"

const meta = {
  title: "Components/StatusDot",
  component: StatusDot,
  args: { status: "ok", label: "Online" },
  argTypes: { status: { control: "inline-radio", options: ["ok", "busy", "warn", "error", "off"] } },
} satisfies Meta<typeof StatusDot>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const all = [
  ["ok", "Online"],
  ["busy", "Running a task"],
  ["warn", "Low storage"],
  ["error", "Crashed"],
  ["off", "Asleep"],
] as const

export const Statuses: Story = {
  render: () => (
    <Row>
      {all.map(([status, label]) => (
        <span key={status} className="inline-flex items-center gap-1.5 text-sm">
          <StatusDot status={status} label={null} />
          {label}
        </span>
      ))}
    </Row>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {all.map(([status, label]) => (
          <StatusDot key={status} status={status} label={label} />
        ))}
      </Row>
    </LookGrid>
  ),
}
