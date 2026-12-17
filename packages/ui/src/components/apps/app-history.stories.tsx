import { LookGrid, many, Narrow, sampleAppHistory, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { AppHistory, AppHistorySkeleton } from "./app-history"

const meta = {
  title: "Components/Apps/AppHistory",
  component: AppHistory,
  args: { entries: sampleAppHistory },
} satisfies Meta<typeof AppHistory>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Paging: Story = {
  args: { more: { hasMore: true, onLoadMore: fn(), label: "Show older" } },
}

export const LoadingMore: Story = {
  args: { more: { hasMore: true, loading: true, onLoadMore: fn(), label: "Show older" } },
}

export const Many: Story = {
  args: {
    entries: many(200, (index) => ({
      id: String(index),
      day: `Day ${Math.floor(index / 12) + 1}`,
      time: "12:00",
      actor: index % 3 === 0 ? "you" : "agent",
      title: `Entry ${index + 1}`,
      href: "#entry",
    })),
  },
}

export const LongText: Story = {
  render: () => (
    <Narrow>
      <AppHistory
        entries={[
          { id: "1", day: text.long, time: "12:00", actor: "app", title: text.long, detail: text.unbroken },
          { id: "2", day: text.long, actor: "you", title: text.unbroken, href: "#entry" },
        ]}
      />
    </Narrow>
  ),
}

export const NothingYet: Story = {
  render: () => <Empty title="Nothing happened here yet" description="What you and the agent do shows up here." />,
}

export const Loading: Story = { render: () => <AppHistorySkeleton /> }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AppHistory {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <AppHistory entries={sampleAppHistory.slice(0, 5)} />
    </LookGrid>
  ),
}
