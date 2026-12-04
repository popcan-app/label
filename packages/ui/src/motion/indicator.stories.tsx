import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Indicator, IndicatorGroup } from "./indicator"

const meta = {
  title: "Foundations/Motion/Indicator",
  component: Indicator,
  args: { active: true },
  decorators: [
    (Story) => (
      <div className="relative isolate min-h-8 w-40 rounded-md px-2 py-1.5 text-sm">
        {Story()}
        Selected row
      </div>
    ),
  ],
} satisfies Meta<typeof Indicator>

export default meta
type Story = StoryObj<typeof meta>

const sections = ["Inbox", "Phones", "Storage", "Settings"]

function IndicatorList({ items, label = "Sections" }: { items: string[]; label?: string }) {
  const [current, setCurrent] = useState(items[0])
  if (items.length === 0) return <p className="text-sm text-muted-foreground">No sections</p>
  return (
    <IndicatorGroup>
      <ul aria-label={label} className="flex w-full min-w-0 flex-col gap-0.5">
        {items.map((item) => (
          <li key={item} className="min-w-0">
            <button
              type="button"
              aria-current={item === current ? "true" : undefined}
              onClick={() => setCurrent(item)}
              className="relative isolate flex min-h-7 w-full min-w-0 items-center rounded-md px-2 text-start text-sm"
            >
              <Indicator active={item === current} />
              <span dir="auto" className="min-w-0 truncate" title={item}>
                {item}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </IndicatorGroup>
  )
}

export const Default: Story = {}

export const Inactive: Story = { args: { active: false } }

export const List: Story = { decorators: [], render: () => <IndicatorList items={sections} /> }

export const TwoLists: Story = {
  decorators: [],
  render: () => (
    <div className="grid min-w-0 grid-cols-2 gap-4">
      <IndicatorList items={sections} />
      <IndicatorList items={sections} label="Other sections" />
    </div>
  ),
}

export const ManyItems: Story = {
  decorators: [],
  render: () => <IndicatorList items={many(30, (index) => `Device ${index + 1}`)} />,
}

export const ZeroItems: Story = { decorators: [], render: () => <IndicatorList items={[]} /> }

export const LongText: Story = {
  decorators: [],
  render: () => (
    <Narrow>
      <IndicatorList items={[text.long, text.unbroken, text.short]} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  decorators: [],
  render: () => (
    <div dir="rtl">
      <IndicatorList items={["البريد", "الهواتف", "التخزين"]} />
    </div>
  ),
}

export const Looks: Story = {
  decorators: [],
  render: () => (
    <LookGrid>
      <IndicatorList items={sections} />
    </LookGrid>
  ),
}
