import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { JsonViewer } from "./json-viewer"

const offer = {
  tier: "gold",
  tags: ["dairy", "weekly"],
  limit: 1,
  once: true,
  campaign: null,
  stores: [12, 40, 77],
  banner: { width: 640, height: 200, alt: "Double points on dairy" },
}

const meta = {
  title: "Components/DataDisplay/JsonViewer",
  component: JsonViewer,
  args: { label: "Cell value", value: offer },
  decorators: [(Story) => <div className="max-w-md rounded-lg bg-surface-2 p-2">{Story()}</div>],
} satisfies Meta<typeof JsonViewer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ExpandedDeep: Story = {
  args: { defaultExpandDepth: 5 },
}

export const Controlled: Story = {
  args: { expanded: ["$", "$.6"], onExpandedChange: fn() },
}

export const ManyChildren: Story = {
  args: { value: many(500, (i) => ({ id: i, sku: `SKU-${i}` })), pageSize: 25 },
}

export const Caps: Story = {
  args: {
    value: { a: { b: { c: { d: { e: "deep" } } } }, list: many(40, (i) => i) },
    maxDepth: 3,
    maxChildren: 10,
    defaultExpandDepth: 5,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <JsonViewer {...args} value={{ [text.unbroken]: text.long, id: text.unbroken }} />
    </Narrow>
  ),
}

export const Scalars: Story = {
  render: (args) => (
    <div className="grid gap-2">
      <JsonViewer {...args} value="plain string" />
      <JsonViewer {...args} value={42} />
      <JsonViewer {...args} value={null} />
      <JsonViewer {...args} value={{}} />
      <JsonViewer {...args} value={[]} />
    </div>
  ),
}

export const HostileStrings: Story = {
  args: { value: { "<img src=x>": "<script>alert(1)</script>", bidi: "user‮nimda" } },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <JsonViewer {...args} value={{ title: "عرض خاص على الفواكه", points: 150 }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <JsonViewer {...args} />
    </LookGrid>
  ),
}
