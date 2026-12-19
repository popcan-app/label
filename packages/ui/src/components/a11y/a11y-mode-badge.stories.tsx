import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { A11yModeBadge } from "./a11y-mode-badge"

const meta = {
  title: "Components/Accessibility/A11yModeBadge",
  component: A11yModeBadge,
} satisfies Meta<typeof A11yModeBadge>

export default meta
type Story = StoryObj<typeof meta>

const turnOff = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Turn off
  </Button>
)

export const On: Story = {}

export const WithAction: Story = { args: { action: turnOff } }

export const OffInApp: Story = { args: { paused: true, app: "Northbank" } }

export const OffInUnnamedApp: Story = { args: { paused: true } }

export const LongAppName: Story = {
  render: (args) => (
    <Narrow width={220}>
      <Stack>
        <A11yModeBadge {...args} paused app={text.long} />
        <A11yModeBadge {...args} paused app={text.unbroken} action={turnOff} />
      </Stack>
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Stack>
        <A11yModeBadge {...args} />
        <A11yModeBadge {...args} paused app="Northbank" />
      </Stack>
    </LookGrid>
  ),
}
