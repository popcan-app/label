import { LookGrid, Narrow, sampleNews, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { NewsCard } from "./news-card"

const [first, , third] = sampleNews

const meta = {
  title: "Components/Portal/NewsCard",
  component: NewsCard,
  args: { ...first, onOpen: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof NewsCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Read: Story = { args: { ...third, onOpen: fn() } }

export const Selected: Story = { args: { selected: true } }

export const NoLink: Story = { args: { href: undefined, onOpen: undefined } }

export const UnsafeLink: Story = { args: { href: "javascript:alert(1)" } }

export const NoSummary: Story = { args: { summary: undefined, tag: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <NewsCard {...args} title={text.unbroken} summary={`${text.long} ${text.long}`} tag={{ label: text.long }} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NewsCard
        {...args}
        title="الإصدار 1.4"
        summary="حافظة مشتركة ونسخ احتياطية أصغر"
        labels={{ readMore: "اقرأ المزيد", newMarker: "جديد" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NewsCard {...args} />
    </LookGrid>
  ),
}
