import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CommitList, type SkillCommit } from "./commit-list"

const commits: SkillCommit[] = [
  {
    hash: "a1c9e2f4b0d1",
    message: "Skip promos that need a coupon code",
    author: "Agent",
    authorKind: "agent",
    timeText: "Today 14:05",
    pushed: false,
  },
  {
    hash: "7f3d2109c8e7",
    message: "Read selectors from artifacts",
    author: "You",
    timeText: "Dec 3, 22:12",
    pushed: true,
  },
  {
    hash: "e02b9aa61f33",
    message: "Fix tap on the new Offers tab layout",
    author: "Agent",
    authorKind: "agent",
    timeText: "Dec 1, 09:20",
    pushed: true,
  },
  { hash: "4c81d07aa902", message: "First version", author: "You", timeText: "Nov 28, 18:45", pushed: true },
]

const meta = {
  title: "Components/Skills/CommitList",
  component: CommitList,
  args: { label: "History", commits, onSelect: fn() },
  decorators: [(Story) => <div className="w-80 max-w-full">{Story()}</div>],
} satisfies Meta<typeof CommitList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ReadOnly: Story = { args: { onSelect: undefined } }

export const Loading: Story = { args: { loading: true } }

export const Empty: Story = { args: { commits: [] } }

const older = many(60, (index) => ({
  hash: `${(index + 16).toString(16).padStart(2, "0")}c0ffee${index}`,
  message: `Change ${60 - index}`,
  author: index % 2 ? "You" : "Agent",
  authorKind: index % 2 ? ("person" as const) : ("agent" as const),
  timeText: `Nov ${(index % 27) + 1}`,
  pushed: true,
}))

function PagedDemo() {
  const [shown, setShown] = useState(10)
  return (
    <CommitList
      label="History"
      commits={older.slice(0, shown)}
      hasMore={shown < older.length}
      onLoadMore={() => setShown((count) => count + 10)}
    />
  )
}

export const LoadMore: Story = { render: () => <PagedDemo /> }

export const LoadingMore: Story = { args: { hasMore: true, onLoadMore: fn(), loadingMore: true } }

export const LongText: Story = {
  args: {
    commits: [{ hash: text.unbroken, message: text.long, author: text.unbroken, timeText: text.short, pushed: false }],
  },
  render: (args) => (
    <Narrow width={220}>
      <CommitList {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    commits: [
      {
        hash: "a1c9e2f",
        message: "تخطي العروض",
        author: "الوكيل",
        authorKind: "agent",
        timeText: "اليوم",
        pushed: false,
      },
    ],
    notPushedLabel: "غير مرفوع",
  },
  render: (args) => (
    <div dir="rtl">
      <CommitList {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CommitList {...args} />
    </LookGrid>
  ),
}
