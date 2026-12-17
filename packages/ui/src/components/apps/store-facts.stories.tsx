import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { StoreFacts } from "./store-facts"

const play = {
  rating: 4.6,
  ratings: "128K",
  downloads: "5M+",
  size: "42 MB",
  updated: "3 Dec 2026",
  age: "3+",
  ads: false,
  purchases: true,
}

const meta = {
  title: "Components/Apps/StoreFacts",
  component: StoreFacts,
  args: { facts: play },
} satisfies Meta<typeof StoreFacts>

export default meta
type Story = StoryObj<typeof meta>

export const GooglePlay: Story = {}

export const FDroid: Story = {
  args: {
    facts: { size: "12 MB", updated: "28 Nov 2026", licence: "GPL-3.0-only", since: "2019", android: "8.0 or newer" },
  },
}

export const OneFact: Story = { args: { facts: { size: "12 MB" } } }

export const NoFacts: Story = {
  render: () => (
    <div className="grid gap-2">
      <StoreFacts facts={{}} />
      <p className="text-sm text-muted-foreground">With no facts the strip is not drawn.</p>
    </div>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow>
      <StoreFacts facts={{ ...play, licence: text.unbroken, android: text.long }} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StoreFacts {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StoreFacts {...args} />
    </LookGrid>
  ),
}
