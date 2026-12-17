import type { Meta, StoryObj } from "@storybook/react-vite"
import { sampleApp, SampleScreen, sampleShots } from "./apps"
import { Narrow } from "./frames"

const meta = {
  title: "Storybook kit/Apps",
  component: SampleScreen,
  args: { paint: sampleApp("greenleaf").paint, title: "Greenleaf" },
} satisfies Meta<typeof SampleScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Narrow>
      <SampleScreen {...args} />
    </Narrow>
  ),
}

export const Screenshots: Story = {
  render: () => (
    <div className="flex min-w-0 flex-wrap gap-3">
      {sampleShots(3).map((shot) => (
        <img key={shot.id} src={shot.src} alt={shot.alt} className="h-64 rounded-xl" />
      ))}
    </div>
  ),
}
