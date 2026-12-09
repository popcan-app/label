import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { StatusDot, StatusLabel } from "./status-dot"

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

export const Labels: Story = {
  render: () => (
    <div className="grid gap-2 text-sm">
      {all.map(([status, label]) => (
        <StatusLabel key={status} status={status}>
          {label}
        </StatusLabel>
      ))}
      {all.map(([status, label]) => (
        <StatusLabel key={`${status}-toned`} status={status} toned>
          {label} · 4 s ago
        </StatusLabel>
      ))}
    </div>
  ),
}

export const LabelLongText: Story = {
  render: () => (
    <Narrow width={160}>
      <StatusLabel status="warn" toned title={text.long}>
        {text.long}
      </StatusLabel>
    </Narrow>
  ),
}
