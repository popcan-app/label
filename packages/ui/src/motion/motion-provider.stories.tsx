import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../components/button"
import { MotionProvider, reducedMotionModes } from "./motion-provider"

const meta = {
  title: "Foundations/Motion provider",
  component: MotionProvider,
  args: { children: null, reducedMotion: "user" },
  argTypes: { reducedMotion: { control: "inline-radio", options: reducedMotionModes } },
  render: ({ reducedMotion }) => (
    <MotionProvider reducedMotion={reducedMotion}>
      <p className="mb-3 max-w-[60ch] text-sm text-muted-foreground">
        Wraps the app once. It sets the default spring and, with reducedMotion "user", follows the system reduce-motion
        setting: with it on, presses keep only the shadow change and nothing tilts or scales. The app's own setting
        overrides it: "always" reduces motion everywhere in the kit, "never" keeps it.
      </p>
      <Button variant="primary">Press near an edge</Button>
    </MotionProvider>
  ),
} satisfies Meta<typeof MotionProvider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AlwaysReduced: Story = { args: { reducedMotion: "always" } }

export const NeverReduced: Story = { args: { reducedMotion: "never" } }
