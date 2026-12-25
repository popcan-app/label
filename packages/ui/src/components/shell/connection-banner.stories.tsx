import { LookGrid, Narrow as NarrowFrame, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ConnectionBanner } from "./connection-banner"

const meta = {
  title: "Components/ConnectionBanner",
  component: ConnectionBanner,
  args: { onRetry: fn() },
} satisfies Meta<typeof ConnectionBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Since: Story = { args: { children: "Last update at 14:20. Trying again on its own." } }

export const Retrying: Story = { args: { retrying: true } }

export const WithoutRetry: Story = { args: { onRetry: undefined } }

export const LongText: Story = {
  args: { children: `${text.long} ${text.unbroken}` },
  render: (args) => (
    <NarrowFrame width={390}>
      <ConnectionBanner {...args} />
    </NarrowFrame>
  ),
}

export const RightToLeft: Story = { args: { dir: "rtl" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <ConnectionBanner {...args} />
    </LookGrid>
  ),
}
