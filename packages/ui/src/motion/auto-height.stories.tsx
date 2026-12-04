import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../components/button"
import { AutoHeight } from "./auto-height"

const meta = {
  title: "Foundations/Motion/AutoHeight",
  component: AutoHeight,
  args: { children: "Content that may grow" },
} satisfies Meta<typeof AutoHeight>

export default meta
type Story = StoryObj<typeof meta>

function AutoHeightDemo({ line = "Log line" }: { line?: string }) {
  const [count, setCount] = useState(2)
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-2">
      <div className="flex min-w-0 flex-wrap gap-2">
        <Button onClick={() => setCount((value) => Math.min(12, value + 1))} disabled={count >= 12}>
          Add line
        </Button>
        <Button onClick={() => setCount((value) => Math.max(0, value - 1))} disabled={count <= 0}>
          Remove line
        </Button>
      </div>
      <AutoHeight className="w-full rounded-lg bg-surface-2">
        <ul className="flex min-w-0 flex-col gap-1 p-3 text-sm">
          {count === 0 ? <li className="text-muted-foreground">No lines</li> : null}
          {many(count, (index) => (
            <li key={index} dir="auto" className="[overflow-wrap:anywhere]">
              {line} {index + 1}
            </li>
          ))}
        </ul>
      </AutoHeight>
    </div>
  )
}

export const Default: Story = {
  render: (args) => (
    <AutoHeight {...args} className="rounded-lg bg-surface-2">
      <p className="p-3 text-sm">{args.children}</p>
    </AutoHeight>
  ),
}

export const Growing: Story = { render: () => <AutoHeightDemo /> }

export const LongText: Story = {
  render: () => (
    <Narrow>
      <AutoHeightDemo line={`${text.long} ${text.unbroken}`} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <AutoHeightDemo line="سطر" />
    </div>
  ),
}

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <AutoHeightDemo />
    </LookGrid>
  ),
}
