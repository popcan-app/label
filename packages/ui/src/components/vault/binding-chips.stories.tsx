import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Plus } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { BindingChips, type BindingItem } from "./binding-chips"

const items: BindingItem[] = [
  { id: "s1", kind: "site", label: "shop.example.com" },
  { id: "k1", kind: "skill", label: "greenleaf/login.ts" },
  { id: "a1", kind: "agent", label: "Built-in agent" },
  { id: "m1", kind: "mcp", label: "Desktop client" },
  { id: "d1", kind: "device", label: "Pixel-ish 6.1″" },
  { id: "p1", kind: "app", label: "Greenleaf", removable: false },
]

const bindAction = (
  <Button variant="ghost" size="sm" onClick={fn()}>
    <Plus aria-hidden />
    Bind
  </Button>
)

const meta = {
  title: "Components/Vault/BindingChips",
  component: BindingChips,
  args: { items, label: "Bound to", onRemove: fn(), onExpandedChange: fn() },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof BindingChips>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = { args: { action: bindAction } }

export const ReadOnly: Story = { args: { onRemove: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const Empty: Story = {
  args: { items: [], empty: "Not bound. Any skill can read it.", action: bindAction },
}

const manyItems = many(40, (index): BindingItem => ({
  id: `b${index}`,
  kind: index % 2 ? "skill" : "device",
  label: index % 2 ? `skill-${index}.ts` : `Device ${index}`,
}))

export const ManyCollapsed: Story = { args: { items: manyItems, maxItems: 6 } }

export const ManyExpanded: Story = { args: { items: manyItems, maxItems: 6, defaultExpanded: true } }

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={200}>
      <BindingChips
        {...args}
        items={[
          { id: "l1", kind: "site", label: text.unbroken },
          { id: "l2", kind: "skill", label: text.long },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <BindingChips
        {...args}
        label="مرتبط بـ"
        removeLabel={(label) => `إزالة ${label}`}
        items={[
          { id: "r1", kind: "device", label: "هاتف العمل" },
          { id: "r2", kind: "site", label: "shop.example.com" },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <BindingChips {...args} items={items.slice(0, 3)} />
    </LookGrid>
  ),
}
