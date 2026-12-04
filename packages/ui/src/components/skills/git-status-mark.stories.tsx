import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { GitStatusMark } from "./git-status-mark"

const meta = {
  title: "Components/Skills/GitStatusMark",
  component: GitStatusMark,
  args: { status: "modified" },
} satisfies Meta<typeof GitStatusMark>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const all = (
  <Row>
    <GitStatusMark status="added" />
    <GitStatusMark status="modified" />
    <GitStatusMark status="deleted" />
    <GitStatusMark status="renamed" />
    <GitStatusMark status="untracked" />
  </Row>
)

export const AllStatuses: Story = { render: () => all }

export const CustomLabel: Story = { args: { status: "added", label: "Neu" } }

export const RightToLeft: Story = { render: () => <div dir="rtl">{all}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{all}</LookGrid> }
