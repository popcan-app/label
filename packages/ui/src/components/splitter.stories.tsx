import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Splitter } from "./splitter"

const meta = {
  title: "Components/Splitter",
  component: Splitter,
  args: { value: 240, min: 160, max: 400, label: "Resize sidebar", edge: "start", onValueChange: fn() },
} satisfies Meta<typeof Splitter>

export default meta
type Story = StoryObj<typeof meta>

function Resizable({ rtl = false }: { rtl?: boolean }) {
  const [width, setWidth] = useState(240)
  return (
    <div dir={rtl ? "rtl" : undefined} className="flex h-48 overflow-hidden rounded-xl inset-ring inset-ring-border">
      <div style={{ width }} className="grid shrink-0 place-items-center bg-sidebar text-sm tabular-nums">
        {width}px
      </div>
      <Splitter value={width} onValueChange={setWidth} min={160} max={400} label="Resize sidebar" edge="start" />
      <div className="grid flex-1 place-items-center bg-surface text-sm text-muted-foreground">Content</div>
    </div>
  )
}

export const Default: Story = { render: () => <Resizable /> }

export const RightToLeft: Story = { render: () => <Resizable rtl /> }
