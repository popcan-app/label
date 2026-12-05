import { LookGrid, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { fn } from "storybook/test"
import { DropdownMenuItem } from "./dropdown-menu"
import { MoreMenu, type MoreMenuItem } from "./more-menu"

const items: MoreMenuItem[] = [
  { id: "edit", label: "Edit", icon: <Pencil aria-hidden />, onSelect: fn() },
  { id: "contacts", label: "Add to contacts", onSelect: fn() },
  { id: "unread", label: "Mark as unread", disabled: true, onSelect: fn() },
  { id: "block", label: "Block number", icon: <Trash2 aria-hidden />, tone: "danger", separated: true, onSelect: fn() },
]

const meta = {
  title: "Components/MoreMenu",
  component: MoreMenu,
  args: { label: "More", items, onOpenChange: fn() },
} satisfies Meta<typeof MoreMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const OtherIcon: Story = { args: { icon: <MoreHorizontal aria-hidden />, variant: "quiet", size: "md" } }

export const Children: Story = {
  args: {
    items: undefined,
    defaultOpen: true,
    children: <DropdownMenuItem onSelect={fn()}>Composed item</DropdownMenuItem>,
  },
}

export const ZeroItems: Story = { args: { items: [], defaultOpen: true } }

export const ManyItems: Story = {
  args: {
    defaultOpen: true,
    items: Array.from({ length: 14 }, (_, index) => ({
      id: `i${index}`,
      label: `Action ${index + 1}`,
      onSelect: fn(),
    })),
  },
}

export const LongText: Story = {
  args: { defaultOpen: true, items: [{ id: "long", label: text.long, onSelect: fn() }] },
}

export const Disabled: Story = { args: { disabled: true } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MoreMenu {...args} label="المزيد" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <MoreMenu {...args} />
      </Row>
    </LookGrid>
  ),
}
