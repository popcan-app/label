import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Switch } from "./switch"

const meta = {
  title: "Components/Switch",
  component: Switch,
  args: { "aria-label": "Keep awake", onCheckedChange: fn() },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const States: Story = {
  render: (args) => (
    <Row>
      <Switch {...args} aria-label="Off" />
      <Switch {...args} aria-label="On" defaultChecked />
      <Switch {...args} aria-label="Disabled off" disabled />
      <Switch {...args} aria-label="Disabled on" disabled defaultChecked />
      <Switch {...args} aria-label="Invalid" aria-invalid />
    </Row>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Row>
        <Switch {...args} />
        <Switch {...args} defaultChecked />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <Switch {...args} />
        <Switch {...args} defaultChecked />
      </Row>
    </LookGrid>
  ),
}
