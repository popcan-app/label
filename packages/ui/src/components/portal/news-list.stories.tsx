import { LookGrid, many, Narrow, sampleNews, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { NewsList } from "./news-list"

const meta = {
  title: "Components/Portal/NewsList",
  component: NewsList,
  args: { label: "News", items: sampleNews, onOpen: fn(), emptyTitle: "No news yet" },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof NewsList>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [selected, setSelected] = useState<string>("n1")
  return (
    <NewsList label="News" items={sampleNews} selectedId={selected} onOpen={setSelected} emptyTitle="No news yet" />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = { args: { state: "error", error: "popcan.app did not answer", onRetry: fn() } }

export const Empty: Story = { args: { items: [], emptyDescription: "Posts from popcan.app show up here" } }

export const ManyItems: Story = {
  args: {
    items: many(40, (index) => ({ id: String(index), title: `Post ${index + 1}`, date: "Nov 1" })),
    maxItems: 20,
    hasMore: true,
    onLoadMore: fn(),
    summary: "20 of 40 posts",
  },
}

export const PostCount: Story = { args: { totalCount: 6 } }

export const OnePost: Story = {
  args: { items: [{ id: "one", title: "Image update 16.3", date: "Dec 2" }], totalCount: 1 },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <NewsList {...args} items={[{ id: "l", title: text.unbroken, date: "Nov 1", summary: text.long }]} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NewsList {...args} items={[{ id: "r", title: "تحديث الصورة 16.3", date: "2 ديسمبر" }]} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NewsList {...args} items={sampleNews.slice(0, 2)} />
    </LookGrid>
  ),
}
