import { LookGrid, sampleShots, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ScreenshotStrip } from "./store-shots"

const meta = {
  title: "Components/Apps/ScreenshotStrip",
  component: ScreenshotStrip,
  args: { shots: sampleShots(5), onIndexChange: fn() },
} satisfies Meta<typeof ScreenshotStrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Wide: Story = { args: { shots: sampleShots(3, true) } }

export const Mixed: Story = {
  args: { shots: [...sampleShots(2), ...sampleShots(3, true).slice(2)] },
}

export const One: Story = { args: { shots: sampleShots(1) } }

export const Many: Story = { args: { shots: sampleShots(60) } }

export const Viewer: Story = {
  args: { defaultIndex: 1 },
  parameters: { docs: { disable: true } },
  tags: ["!autodocs"],
}

export const Broken: Story = {
  args: { shots: [{ id: "1", src: "data:image/png;base64,broken", alt: text.long, width: 270, height: 560 }] },
}

export const Loading: Story = { args: { shots: [], loading: true } }

export const NoPictures: Story = {
  render: () => (
    <div className="grid gap-2">
      <ScreenshotStrip shots={[]} />
      <p className="text-sm text-muted-foreground">With no pictures the strip is not drawn.</p>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ScreenshotStrip {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <ScreenshotStrip shots={sampleShots(3)} />
    </LookGrid>
  ),
}
