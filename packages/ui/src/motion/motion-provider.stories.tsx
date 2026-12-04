import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../components/button"
import { MotionProvider } from "./motion-provider"

const meta = {
  title: "Foundations/Motion provider",
  component: MotionProvider,
  args: { children: null },
} satisfies Meta<typeof MotionProvider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <MotionProvider>
      <p className="mb-3 max-w-[60ch] text-sm text-muted-foreground">
        Wraps the app once. It sets the default spring and follows the system reduce-motion setting: with it on, presses
        keep only the shadow change and nothing tilts or scales.
      </p>
      <Button variant="primary">Press near an edge</Button>
    </MotionProvider>
  ),
}
