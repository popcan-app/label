import type { Meta, StoryObj } from "@storybook/react-vite"
import { Corners, Swatches } from "./swatches"

const meta = {
  title: "Storybook kit/Swatches",
  component: Swatches,
} satisfies Meta<typeof Swatches>

export default meta
type Story = StoryObj<typeof meta>

export const Colours: Story = {}

export const Shapes: Story = { render: () => <Corners /> }
