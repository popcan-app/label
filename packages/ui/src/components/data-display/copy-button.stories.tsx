import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { CopyButton } from "./copy-button"

const meta = {
  title: "Components/DataDisplay/CopyButton",
  component: CopyButton,
  args: { onClick: fn() },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const States: Story = {
  render: (args) => (
    <Row>
      <CopyButton {...args} />
      <CopyButton {...args} copied />
      <CopyButton {...args} disabled />
      <CopyButton {...args} size="md" copyLabel="Copy the token" />
    </Row>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CopyButton {...args} copyLabel="نسخ" copiedLabel="تم النسخ" copied />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <CopyButton {...args} />
        <CopyButton {...args} copied />
      </Row>
    </LookGrid>
  ),
}
