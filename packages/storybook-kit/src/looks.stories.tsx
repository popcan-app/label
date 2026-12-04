import type { Meta, StoryObj } from "@storybook/react-vite"
import { LookGrid } from "./looks"

const meta = {
  title: "Storybook kit/Look grid",
  component: LookGrid,
  args: { children: <p className="text-sm">The same content in every look.</p> },
} satisfies Meta<typeof LookGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Every: Story = {}

export const DarkOnly: Story = { args: { only: ["ink", "cola", "grape"] } }
