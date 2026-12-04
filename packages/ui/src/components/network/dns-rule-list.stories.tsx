import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DnsRuleList, type DnsRule } from "./dns-rule-list"

const rules: DnsRule[] = [
  { id: "1", pattern: "printer.home.example", address: "192.0.2.40" },
  { id: "2", pattern: "*.ads.example", address: "0.0.0.0" },
  { id: "3", pattern: "nas.example.test", address: "2001:db8::10" },
]

const meta = {
  title: "Components/Network/DnsRuleList",
  component: DnsRuleList,
  args: { rules, onAdd: fn(), onRemove: fn() },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof DnsRuleList>

export default meta
type Story = StoryObj<typeof meta>

function DnsDemo() {
  const [list, setList] = useState<DnsRule[]>(rules)
  const [next, setNext] = useState(10)
  return (
    <DnsRuleList
      rules={list}
      limit={6}
      onAdd={(rule) => {
        setList([...list, { id: String(next), ...rule }])
        setNext(next + 1)
      }}
      onRemove={(id) => setList(list.filter((rule) => rule.id !== id))}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <DnsDemo /> }

export const Empty: Story = { args: { rules: [] } }

export const Disabled: Story = { args: { disabled: true } }

export const Full: Story = { args: { limit: 3 } }

export const ManyItems: Story = {
  args: {
    rules: many(140, (index) => ({ id: String(index), pattern: `host-${index}.example`, address: `192.0.2.${index}` })),
    maxItems: 20,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <DnsRuleList
        {...args}
        rules={[{ id: "long", pattern: `${text.unbroken}.example`, address: "2001:db8:aaaa:bbbb:cccc:dddd:eeee:ffff" }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DnsRuleList {...args} labels={{ pattern: "النطاق", address: "الإجابة", add: "إضافة" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DnsRuleList {...args} />
    </LookGrid>
  ),
}
