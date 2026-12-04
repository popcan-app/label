import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Kbd } from "./kbd"

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  args: { children: "⌘K" },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Keys: Story = {
  render: () => (
    <Row>
      <Kbd>⌘K</Kbd>
      <Kbd>⇧⌘P</Kbd>
      <Kbd>Esc</Kbd>
      <Kbd>Ctrl Alt Delete</Kbd>
      <span className="inline-flex items-center gap-1 text-sm">
        Press <Kbd>?</Kbd> for shortcuts
      </span>
    </Row>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        <Kbd>⌘K</Kbd>
        <Kbd>Esc</Kbd>
      </Row>
    </LookGrid>
  ),
}
