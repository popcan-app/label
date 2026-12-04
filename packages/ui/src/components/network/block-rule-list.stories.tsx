import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { BlockRuleList, type BlockRule } from "./block-rule-list"

const rules: BlockRule[] = [
  { id: "1", pattern: "*.ads.example", hits: 1932 },
  { id: "2", pattern: "telemetry.example.org", hits: 412 },
  { id: "3", pattern: "pixel.example.com", hits: 0 },
  { id: "4", pattern: "tracker.example.net" },
]

const meta = {
  title: "Components/Network/BlockRuleList",
  component: BlockRuleList,
  args: { rules, onAdd: fn(), onRemove: fn() },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof BlockRuleList>

export default meta
type Story = StoryObj<typeof meta>

function BlockDemo() {
  const [list, setList] = useState<BlockRule[]>(rules)
  const [next, setNext] = useState(10)
  return (
    <BlockRuleList
      rules={list}
      limit={8}
      onAdd={(pattern) => {
        setList([...list, { id: String(next), pattern }])
        setNext(next + 1)
      }}
      onRemove={(id) => setList(list.filter((rule) => rule.id !== id))}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <BlockDemo /> }

export const Empty: Story = { args: { rules: [] } }

export const Disabled: Story = { args: { disabled: true } }

export const Full: Story = { args: { limit: 4 } }

export const ManyItems: Story = {
  args: {
    rules: many(300, (index) => ({ id: String(index), pattern: `ads-${index}.example`, hits: index * 37 })),
    maxItems: 25,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <BlockRuleList
        {...args}
        rules={[{ id: "long", pattern: `*.${text.unbroken}.example`, hits: 1_234_567 }]}
        labels={{ emptyDescription: text.long }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <BlockRuleList {...args} labels={{ pattern: "النطاق", add: "حظر", hits: (count) => `${count} محظور` }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <BlockRuleList {...args} />
    </LookGrid>
  ),
}
