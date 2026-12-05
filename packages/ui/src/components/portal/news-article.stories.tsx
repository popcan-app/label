import { LookGrid, many, Narrow, sampleNewsArticle, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { NewsArticle } from "./news-article"

const meta = {
  title: "Components/Portal/NewsArticle",
  component: NewsArticle,
  args: { ...sampleNewsArticle, onBack: fn(), backLabel: "All news" },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof NewsArticle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { blocks: [] } }

export const HostileText: Story = {
  args: {
    blocks: [
      { type: "paragraph", text: "<script>alert(1)</script> <b>not bold</b> ‮gnp.exe" },
      { type: "link", label: "Unsafe link stays text", href: "javascript:alert(1)" },
    ],
  },
}

export const Truncated: Story = {
  args: {
    blocks: many(30, (index) => ({ type: "paragraph" as const, text: `Paragraph ${index + 1}` })),
    maxBlocks: 10,
    truncatedLabel: "The rest of this post is on popcan.app",
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <NewsArticle
        {...args}
        title={text.unbroken}
        blocks={[
          { type: "paragraph", text: `${text.long} ${text.unbroken}` },
          { type: "code", text: text.unbroken },
          { type: "link", label: text.unbroken, href: "https://popcan.app/news" },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NewsArticle
        {...args}
        title="الإصدار 1.4"
        backLabel="كل الأخبار"
        blocks={[
          { type: "paragraph", text: "حافظة مشتركة ونسخ احتياطية أصغر" },
          { type: "list", items: ["أولاً", "ثانياً"] },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NewsArticle {...args} />
    </LookGrid>
  ),
}
