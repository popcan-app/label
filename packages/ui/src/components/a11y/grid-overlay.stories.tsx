import { SampleScreen } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { DeviceStage } from "../device/device-stage"
import { GridOverlay, type GridOverlayProps } from "./grid-overlay"

function Stage(args: GridOverlayProps) {
  const [path, setPath] = useState<readonly number[]>(args.path ?? [])
  const overlay = useMemo(
    () => (
      <GridOverlay
        {...args}
        path={path}
        onZoom={(next) => {
          setPath(next)
          args.onZoom(next)
        }}
      />
    ),
    [args, path],
  )
  return (
    <DeviceStage label="Phone screen video" aspectRatio={9 / 20} overlay={overlay}>
      <SampleScreen paint="var(--color-ok)" title="Game" rows={7} />
    </DeviceStage>
  )
}

const meta = {
  title: "Components/Accessibility/GridOverlay",
  component: GridOverlay,
  args: { onZoom: fn(), onTap: fn() },
  decorators: [(Story) => <div className="h-[640px] min-w-0 overflow-hidden rounded-xl">{Story()}</div>],
  render: (args) => <Stage {...args} />,
} satisfies Meta<typeof GridOverlay>

export default meta
type Story = StoryObj<typeof meta>

export const Whole: Story = {}

export const Zoomed: Story = { args: { path: [5] } }

export const LastLevel: Story = { args: { path: [5, 9] } }

export const FourByFour: Story = { args: { rows: 4, columns: 4 } }
