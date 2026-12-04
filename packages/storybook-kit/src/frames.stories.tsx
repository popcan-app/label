import type { Meta, StoryObj } from "@storybook/react-vite"
import { Narrow, Row, Stack } from "./frames"
import { text } from "./sample"

const meta = {
  title: "Storybook kit/Frames",
  component: Narrow,
  args: { children: text.long },
} satisfies Meta<typeof Narrow>

export default meta
type Story = StoryObj<typeof meta>

export const NarrowFrame: Story = {}

export const RowAndStack: Story = {
  render: () => (
    <Stack>
      <Row>
        <span>One</span>
        <span>Two</span>
        <span>Three</span>
      </Row>
      <Narrow width={140}>
        <span className="[overflow-wrap:anywhere]">{text.unbroken}</span>
      </Narrow>
    </Stack>
  ),
}
