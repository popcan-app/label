import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CountBadge } from "./count-badge"

const meta = {
  title: "Components/CountBadge",
  component: CountBadge,
  args: { count: 3, label: "3 unread" },
  argTypes: {
    tone: { control: "inline-radio", options: ["brand", "agent-soft", "primary", "danger", "agent", "neutral"] },
  },
} satisfies Meta<typeof CountBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Counts: Story = {
  render: () => (
    <Row>
      <CountBadge count={0} label="Nothing unread" />
      <CountBadge count={1} label="1 unread" />
      <CountBadge count={42} label="42 unread" tone="danger" />
      <CountBadge count={1500} label="1500 unread" tone="agent" />
      <CountBadge count={12} max={9} label="12 waiting" tone="neutral" />
    </Row>
  ),
}

export const SidebarPills: Story = {
  render: () => (
    <Row>
      <CountBadge count={5} label="5 on" tone="brand" />
      <CountBadge count={2} label="2 need you" tone="agent-soft" />
      <CountBadge count={6} text="6/12" label="6 of 12 earned" tone="brand" />
      <CountBadge count={140} label="140 skills" tone="brand" />
    </Row>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        <CountBadge count={3} label="3" />
        <CountBadge count={14} label="14" tone="brand" />
        <CountBadge count={2} label="2" tone="agent-soft" />
        <CountBadge count={120} label="120" tone="danger" />
        <CountBadge count={8} label="8" tone="agent" />
        <CountBadge count={5} label="5" tone="neutral" />
      </Row>
    </LookGrid>
  ),
}
