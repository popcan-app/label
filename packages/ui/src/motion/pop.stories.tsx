import { LookGrid } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../components/button"
import { CountBadge } from "../components/count-badge"
import { Pop } from "./pop"

const meta = {
  title: "Foundations/Motion/Pop",
  component: Pop,
  args: { popKey: 1, children: "New" },
} satisfies Meta<typeof Pop>

export default meta
type Story = StoryObj<typeof meta>

function PopDemo({ from }: { from?: number }) {
  const [count, setCount] = useState(3)
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <Button onClick={() => setCount((value) => value + 1)}>Add</Button>
      <Button onClick={() => setCount(0)} disabled={count === 0}>
        Clear
      </Button>
      <Pop popKey={count} from={from}>
        <CountBadge count={count} label={`${count} waiting`} />
      </Pop>
    </div>
  )
}

export const Default: Story = {}

export const OnChange: Story = { render: () => <PopDemo /> }

export const Larger: Story = { render: () => <PopDemo from={1.15} /> }

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <PopDemo />
    </div>
  ),
}

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <PopDemo />
    </LookGrid>
  ),
}
