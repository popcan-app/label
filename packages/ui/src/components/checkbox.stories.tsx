import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Checkbox } from "./checkbox"

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  args: { "aria-label": "Select file", onCheckedChange: fn() },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const States: Story = {
  render: (args) => (
    <Row>
      <Checkbox {...args} aria-label="Unchecked" />
      <Checkbox {...args} aria-label="Checked" defaultChecked />
      <Checkbox {...args} aria-label="Some selected" defaultChecked="indeterminate" />
      <Checkbox {...args} aria-label="Disabled" disabled />
      <Checkbox {...args} aria-label="Disabled checked" disabled defaultChecked />
      <Checkbox {...args} aria-label="Invalid" aria-invalid />
    </Row>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <Checkbox {...args} />
        <Checkbox {...args} defaultChecked />
        <Checkbox {...args} defaultChecked="indeterminate" />
      </Row>
    </LookGrid>
  ),
}
