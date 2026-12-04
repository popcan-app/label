import { LookGrid, many, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { WidgetCard } from "./widget-card"
import { WidgetChart, type WidgetChartProps } from "./widget-chart"

const trend = [12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45]
const week = [4, 7, 3, 9, 6, 2, 8]
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function ChartCard(props: WidgetChartProps) {
  return (
    <div className="grid w-80 max-w-full auto-rows-42">
      <WidgetCard title="Points" accent="ok">
        <WidgetChart {...props} />
      </WidgetCard>
    </div>
  )
}

const meta = {
  title: "Components/Widgets/WidgetChart",
  component: WidgetChart,
  args: { kind: "line", values: trend, label: "Points over the last month" },
  render: (args) => <ChartCard {...args} />,
} satisfies Meta<typeof WidgetChart>

export default meta
type Story = StoryObj<typeof meta>

export const Line: Story = {}

export const Spark: Story = { args: { kind: "spark" } }

export const SparkBleed: Story = { args: { kind: "spark", bleed: true } }

export const Bars: Story = { args: { kind: "bar", values: week, labels: days, label: "Offers activated per day" } }

export const Flat: Story = { args: { values: [5, 5, 5, 5] } }

export const SinglePoint: Story = { args: { values: [3] } }

export const Empty: Story = { args: { values: [] } }

export const WithGaps: Story = { args: { values: [1, Number.NaN, 4, Infinity, 2, 6] } }

export const ManyPoints: Story = {
  args: { values: many(5000, (i) => Math.sin(i / 200) * 10 + i / 500), label: "Five thousand samples" },
}

export const ManyBars: Story = { args: { kind: "bar", values: many(60, (i) => (i * 37) % 11) } }

export const Narrowed: Story = {
  decorators: [(Story) => <Narrow width={180}>{Story()}</Narrow>],
  args: { kind: "bar", values: week, labels: days },
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: { kind: "bar", values: week, labels: ["ن", "ث", "ر", "خ", "ج", "س", "ح"] },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ChartCard {...args} />
    </LookGrid>
  ),
}
