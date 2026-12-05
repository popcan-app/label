import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo } from "react"
import { fn } from "storybook/test"
import { WidgetCard } from "./widget-card"
import { WidgetLookMenu, type WidgetLookMenuProps } from "./widget-look-menu"

const meta = {
  title: "Components/Widgets/WidgetLookMenu",
  component: WidgetLookMenu,
  args: {
    title: "Greenleaf points",
    size: "m",
    tone: "tint",
    accent: "agent",
    defaultOpen: true,
    onSizeChange: fn(),
    onToneChange: fn(),
    onAsk: fn(),
    onOpenSkill: fn(),
    onRemove: fn(),
  },
  decorators: [(Story) => <div className="flex min-h-96 w-72 justify-end">{Story()}</div>],
} satisfies Meta<typeof WidgetLookMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Closed: Story = { args: { defaultOpen: false } }

export const NoSolidForThisAccent: Story = { args: { accent: "ok" } }

export const LookOnly: Story = { args: { onAsk: undefined, onOpenSkill: undefined, onRemove: undefined } }

export const NoOptions: Story = { args: { sizes: [], tones: [] } }

export const Disabled: Story = { args: { defaultOpen: false, disabled: true } }

function InCard(args: WidgetLookMenuProps) {
  const menu = useMemo(() => <WidgetLookMenu {...args} defaultOpen={false} />, [args])
  return (
    <div className="grid w-80 auto-rows-42">
      <WidgetCard title={args.title} accent="ok" menu={menu} menuShown>
        Body
      </WidgetCard>
    </div>
  )
}

export const OnACard: Story = { render: (args) => <InCard {...args} /> }

export const LongTitle: Story = {
  render: (args) => (
    <Narrow width={200}>
      <InCard {...args} title={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: {
    title: "النقاط",
    menuLabel: (title) => `قائمة ${title}`,
    sizeLabel: "الحجم",
    toneLabel: "المظهر",
    sizeLabels: { s: "صغير", m: "متوسط", l: "كبير", w: "عريض" },
    toneLabels: { plain: "عادي", tint: "ملون", solid: "مصمت" },
    askLabel: "اطلب من الوكيل تغييره",
    openSkillLabel: "افتح المهارة",
    removeLabel: "إزالة",
  },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <InCard {...args} />
    </LookGrid>
  ),
}
