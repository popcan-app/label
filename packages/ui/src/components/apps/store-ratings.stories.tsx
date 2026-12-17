import { LookGrid, many, Narrow, Row, sampleReviews, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { RatingSummary, ReviewList, StarRating } from "./store-ratings"

const meta = {
  title: "Components/Apps/StoreRatings",
  component: RatingSummary,
  args: { rating: 4.6, ratings: "128K", bars: [72, 16, 6, 2, 4] },
} satisfies Meta<typeof RatingSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoBars: Story = { args: { bars: undefined, ratings: undefined } }

export const NoRatingsYet: Story = {
  render: () => (
    <div className="grid gap-2">
      <RatingSummary rating={0} />
      <p className="text-sm text-muted-foreground">With no rating the summary is not drawn.</p>
    </div>
  ),
}

export const Stars: Story = {
  render: () => (
    <Row>
      {[0, 1, 2.4, 3.5, 5].map((value) => (
        <StarRating key={value} value={value} />
      ))}
      <StarRating value={4} size="sm" />
    </Row>
  ),
}

export const Reviews: Story = {
  render: () => (
    <ReviewList reviews={sampleReviews} more={{ hasMore: true, onLoadMore: fn(), label: "More reviews" }} />
  ),
}

export const LoadingMore: Story = {
  render: () => <ReviewList reviews={sampleReviews} more={{ hasMore: true, loading: true, onLoadMore: fn() }} />,
}

export const Many: Story = {
  render: () => (
    <ReviewList
      reviews={many(60, (index) => ({
        id: String(index),
        author: `Person ${index + 1}`,
        rating: (index % 5) + 1,
        text: text.long,
      }))}
    />
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <RatingSummary {...args} ratings={text.unbroken} />
      <ReviewList
        reviews={[
          {
            id: "1",
            author: text.long,
            rating: 1,
            date: "28 Nov",
            version: text.unbroken,
            text: many(12, () => text.long).join(". "),
            reply: { author: text.unbroken, text: text.unbroken, date: "29 Nov" },
          },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RatingSummary {...args} />
      <ReviewList reviews={sampleReviews} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RatingSummary {...args} />
      <ReviewList reviews={sampleReviews} />
    </LookGrid>
  ),
}
