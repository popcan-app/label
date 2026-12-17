import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { StoreVersionList, type StoreVersion } from "./store-versions"

const versions: StoreVersion[] = [
  { id: "34", version: "3.4", date: "28 Nov 2026", size: "18 MB", state: "newest" },
  { id: "33", version: "3.3", date: "2 Oct 2026", size: "18 MB", state: "installed" },
  { id: "32", version: "3.2", date: "14 Jul 2026", size: "17 MB", state: "older" },
]

const meta = {
  title: "Components/Apps/StoreVersionList",
  component: StoreVersionList,
  args: { versions, onInstall: fn() },
} satisfies Meta<typeof StoreVersionList>

export default meta
type Story = StoryObj<typeof meta>

const offered: StoreVersion[] = [
  { id: "34", version: "3.4", date: "28 Nov 2026", state: "available" },
  { id: "33", version: "3.3", date: "2 Oct 2026", state: "available" },
  { id: "40", version: "4.0 beta", state: "available", reason: "It needs Android 17" },
]

export const Default: Story = {}

export const CanInstall: Story = { args: { versions: offered } }

export const Installing: Story = { args: { versions: offered, installing: "33" } }

export const Many: Story = {
  args: {
    versions: many(80, (index) => ({ id: String(index), version: `2.${80 - index}`, state: "older" })),
    more: { hasMore: true, onLoadMore: fn(), label: "Show older versions" },
  },
}

export const NoVersions: Story = { args: { versions: [], more: { summary: "The store lists no versions" } } }

export const LoadingMore: Story = { args: { more: { hasMore: true, loading: true, onLoadMore: fn() } } }

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <StoreVersionList
        {...args}
        versions={[{ id: "1", version: text.unbroken, date: "2 Oct 2026", state: "available", reason: text.long }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StoreVersionList {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StoreVersionList {...args} />
    </LookGrid>
  ),
}
