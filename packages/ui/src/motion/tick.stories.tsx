import { LookGrid, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../components/button"
import { Tick } from "./tick"

const meta = {
  title: "Foundations/Motion/Tick",
  component: Tick,
  args: { value: 1280, group: "," },
} satisfies Meta<typeof Tick>

export default meta
type Story = StoryObj<typeof meta>

const steps = [0, 7, 128, 4096, 1_250_000, -32]

const percent = (value: number) => `${Math.round(value)}%`

function TickDemo() {
  const [index, setIndex] = useState(1)
  const value = steps[index % steps.length] ?? 0
  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <Button onClick={() => setIndex((current) => current + 1)}>Next value</Button>
      <p className="text-base font-semibold">
        <Tick value={value} group="," /> files
      </p>
      <p className="text-sm text-muted-foreground">
        <Tick value={(index * 37) % 101} format={percent} /> used
      </p>
    </div>
  )
}

export const Default: Story = {}

export const Decimals: Story = { args: { value: 12.3456, decimals: 2 } }

export const NotANumber: Story = { args: { value: Number.NaN } }

export const Huge: Story = {
  render: () => (
    <Narrow width={120}>
      <Tick value={9_876_543_210_123} group="," className="max-w-full truncate" />
    </Narrow>
  ),
}

export const Changing: Story = { render: () => <TickDemo /> }

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <TickDemo />
    </div>
  ),
}

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <TickDemo />
    </LookGrid>
  ),
}
