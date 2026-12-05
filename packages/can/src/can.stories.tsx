import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Can, type CanProps } from "./can"
import { FLAVOURS, ICONS, type PatternId } from "./catalog"
import { paintPattern } from "./patterns"
import { context2d, createSurface } from "./surface"

function paintSample(id: PatternId): HTMLCanvasElement {
  const canvas = createSurface(1024, 768)
  const flavour = FLAVOURS.find((f) => f.id === id) ?? FLAVOURS[0]
  if (flavour) paintPattern(context2d(canvas), canvas.width, canvas.height, flavour)
  return canvas
}

function TexturedCan({ pattern, ...props }: CanProps & { pattern: PatternId }) {
  const [texture] = useState(() => paintSample(pattern))
  return <Can {...props} canTexture={texture} />
}

const meta = {
  title: "Components/Can",
  component: Can,
  args: {
    label: "Achievement can",
    colors: { base: "#0FA3B1", ink: "#ffffff", tab: "metal", accent: "#dfe2e6" },
    tabIcon: ICONS.drop,
    size: 200,
  },
} satisfies Meta<typeof Can>

export default meta
type Story = StoryObj<typeof meta>

export const Texture: Story = {
  render: (args) => <TexturedCan {...args} pattern="tidal" />,
}

export const SolidColours: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      <Can {...args} label="Red can" colors={{ base: "#E8442E", tab: "metal" }} />
      <Can {...args} label="Ink can" colors={{ base: "#1C1D22", tab: "metal", accent: "#3a3d43" }} />
      <Can {...args} label="Tonic can" colors={{ base: "#E9ECEF", tab: "#2F7BE5" }} />
    </div>
  ),
}

export const OffsetU: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      {[0, 0.25, 0.5, 0.75, -0.25].map((offsetU) => (
        <TexturedCan key={offsetU} {...args} label={`Offset ${offsetU}`} pattern="arcade" offsetU={offsetU} />
      ))}
    </div>
  ),
}

export const MetalAndColouredTab: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      <Can {...args} label="Metal tab" variant="lid" colors={{ base: "#5B3FA0", tab: "metal" }} />
      <Can {...args} label="Coloured tab" variant="lid" colors={{ base: "#5B3FA0", tab: "#FF4FD8" }} />
      <Can {...args} label="Gold metal" variant="lid" colors={{ base: "#5B3FA0", tab: "metal", accent: "#e2c27a" }} />
    </div>
  ),
}

export const InvalidIconFallback: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      <Can {...args} label="Unclosed icon" variant="lid" tabIcon="M4 4 L20 4 L12 20" />
      <Can {...args} label="Out of bounds icon" variant="lid" tabIcon="M0 0 L24 0 L12 24z" />
      <Can {...args} label="Garbage icon" variant="lid" tabIcon={"<script>‮"} />
      <Can {...args} label="No icon" variant="lid" tabIcon={null} />
    </div>
  ),
}

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      <TexturedCan {...args} label="Three quarter" pattern="ember" variant="three" />
      <TexturedCan {...args} label="Side" pattern="ember" variant="side" />
      <TexturedCan {...args} label="Lid" pattern="ember" variant="lid" />
    </div>
  ),
}

export const SlowTurn: Story = {
  render: (args) => <TexturedCan {...args} pattern="citrus" spin />,
}

export const Interactive: Story = {
  render: (args) => <TexturedCan {...args} pattern="frost" interactive size={320} />,
}

export const Small: Story = {
  render: (args) => <TexturedCan {...args} pattern="bloom" size={64} />,
}
