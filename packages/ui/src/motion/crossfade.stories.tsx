import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../components/button"
import { Skeleton } from "../components/skeleton"
import { Crossfade } from "./crossfade"

const meta = {
  title: "Foundations/Motion/Crossfade",
  component: Crossfade,
  args: { swapKey: "a", children: "First view" },
} satisfies Meta<typeof Crossfade>

export default meta
type Story = StoryObj<typeof meta>

const states = ["loading", "ready", "error"] as const
type State = (typeof states)[number]

const next: Record<State, State> = { loading: "ready", ready: "error", error: "loading" }

function View({ state, body }: { state: State; body: string }) {
  if (state === "loading") return <Skeleton className="h-16 w-full" />
  if (state === "error") return <p className="rounded-lg bg-danger-soft p-3 text-sm text-danger">Could not load</p>
  return (
    <p dir="auto" className="rounded-lg bg-surface-2 p-3 text-sm [overflow-wrap:anywhere]">
      {body}
    </p>
  )
}

function CrossfadeDemo({ body = "Three snapshots are ready" }: { body?: string }) {
  const [state, setState] = useState<State>("loading")
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-2">
      <Button onClick={() => setState((value) => next[value])}>Next state</Button>
      <Crossfade swapKey={state} className="w-full">
        <View state={state} body={body} />
      </Crossfade>
    </div>
  )
}

export const Default: Story = {}

export const States: Story = { render: () => <CrossfadeDemo /> }

export const LongText: Story = {
  render: () => (
    <Narrow>
      <CrossfadeDemo body={`${text.long} ${text.unbroken}`} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <CrossfadeDemo body="ثلاث لقطات جاهزة" />
    </div>
  ),
}

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <CrossfadeDemo />
    </LookGrid>
  ),
}
