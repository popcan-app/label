import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "./button"
import { Announce, LiveAnnouncer, useAnnouncer } from "./live-announcer"

const meta = {
  title: "Components/LiveAnnouncer",
  component: LiveAnnouncer,
} satisfies Meta<typeof LiveAnnouncer>

export default meta
type Story = StoryObj<typeof meta>

function Controls() {
  const { announce, clear } = useAnnouncer()
  return (
    <div className="flex min-w-0 flex-wrap gap-2">
      <Button onClick={() => announce("Snapshot saved")}>Announce politely</Button>
      <Button onClick={() => announce("The phone went offline", "assertive")}>Announce now</Button>
      <Button
        onClick={() => {
          announce("Installing Northbank")
          announce("Installing Northbank")
          announce("Northbank is installed")
        }}
      >
        Queue three, one repeated
      </Button>
      <Button variant="ghost" onClick={clear}>
        Clear
      </Button>
    </div>
  )
}

export const Default: Story = {
  render: () => (
    <LiveAnnouncer>
      <p className="mb-3 text-sm text-muted-foreground">
        The two live regions are visually hidden. A screen reader speaks what the buttons send.
      </p>
      <Controls />
    </LiveAnnouncer>
  ),
}

function Status() {
  const [count, setCount] = useState(0)
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <Button onClick={() => setCount((value) => value + 1)}>Add a message</Button>
      <span className="text-sm tabular-nums">{count} messages</span>
      <Announce message={count === 0 ? null : `${count} new messages`} />
    </div>
  )
}

export const DeclarativeAnnounce: Story = {
  render: () => (
    <LiveAnnouncer>
      <Status />
    </LiveAnnouncer>
  ),
}

export const Empty: Story = {
  render: () => <LiveAnnouncer />,
}
