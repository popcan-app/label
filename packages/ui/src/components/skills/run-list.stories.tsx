import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { RunList, type RunSummary } from "./run-list"

const runs: RunSummary[] = [
  { id: "42", label: "#42", device: "Pixel-ish 6.1″", startedText: "Today 14:20", durationMs: null, result: "running" },
  { id: "41", label: "#41", device: "Pixel-ish 6.1″", startedText: "Today 14:02", durationMs: 72_000, result: "ok" },
  {
    id: "40",
    label: "#40",
    device: "Pixel-ish 6.1″",
    startedText: "Today 08:00",
    durationMs: 58_000,
    result: "failed",
  },
  {
    id: "39",
    label: "#39",
    device: "Tablet 11″",
    startedText: "Yesterday 08:00",
    durationMs: 4_000,
    result: "cancelled",
  },
]

const meta = {
  title: "Components/Skills/RunList",
  component: RunList,
  args: { label: "Runs", runs, onOpen: fn() },
} satisfies Meta<typeof RunList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NotOpenable: Story = { args: { onOpen: undefined } }

export const Loading: Story = { args: { runs: [], loading: true } }

export const Empty: Story = { args: { runs: [] } }

const all = many(57, (index) => ({
  id: String(index),
  label: `#${57 - index}`,
  device: index % 2 ? "Daily" : "Pixel-ish 6.1″",
  startedText: `Dec ${(index % 28) + 1}, 08:00`,
  durationMs: 40_000 + index * 1000,
  result: index % 9 === 3 ? ("failed" as const) : ("ok" as const),
}))

const demoOpen = fn()

function PagedDemo() {
  const [page, setPage] = useState(1)
  const pageSize = 10
  return (
    <RunList
      label="Runs"
      runs={all.slice((page - 1) * pageSize, page * pageSize)}
      paging={{ page, pageSize, total: all.length, onPageChange: setPage }}
      onOpen={demoOpen}
    />
  )
}

export const Paged: Story = { render: () => <PagedDemo /> }

export const LongText: Story = {
  args: {
    runs: [
      { id: "x", label: text.unbroken, device: text.long, startedText: "Today 14:02", durationMs: 1, result: "ok" },
    ],
  },
  render: (args) => (
    <Narrow width={280}>
      <RunList {...args} layout="auto" />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    runs: [
      { id: "a", label: "#1", device: "هاتف العمل", startedText: "اليوم 14:02", durationMs: 72_000, result: "ok" },
    ],
    resultLabels: { ok: "نجح" },
  },
  render: (args) => (
    <div dir="rtl">
      <RunList {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RunList {...args} layout="cards" />
    </LookGrid>
  ),
}
