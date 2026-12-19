import { SampleScreen, sampleScreenSize, sampleTapTargets, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo } from "react"
import { fn } from "storybook/test"
import { DeviceStage } from "../device/device-stage"
import { projectInto } from "./mirror"
import { NumberOverlay, type NumberOverlayProps } from "./number-overlay"

const project = projectInto(sampleScreenSize)

function Stage(args: NumberOverlayProps) {
  const overlay = useMemo(() => <NumberOverlay {...args} />, [args])
  return (
    <DeviceStage
      label="Phone screen video"
      aspectRatio={sampleScreenSize.width / sampleScreenSize.height}
      overlay={overlay}
    >
      <SampleScreen paint="var(--color-agent)" title="Mia Novak" rows={7} />
    </DeviceStage>
  )
}

const meta = {
  title: "Components/Accessibility/NumberOverlay",
  component: NumberOverlay,
  args: { targets: sampleTapTargets, project, onPick: fn() },
  decorators: [(Story) => <div className="h-[640px] min-w-0 overflow-hidden rounded-xl">{Story()}</div>],
  render: (args) => <Stage {...args} />,
} satisfies Meta<typeof NumberOverlay>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const StartsAtTen: Story = { args: { start: 10 } }

export const Nothing: Story = { args: { targets: [] } }

export const Crowded: Story = {
  args: {
    targets: Array.from({ length: 40 }, (_, index) => ({
      id: `t-${index}`,
      name: index === 0 ? text.long : `Item ${index + 1}`,
      bounds: [
        (index % 5) * 216,
        Math.floor(index / 5) * 300,
        (index % 5) * 216 + 200,
        Math.floor(index / 5) * 300 + 120,
      ] as const,
    })),
  },
}
