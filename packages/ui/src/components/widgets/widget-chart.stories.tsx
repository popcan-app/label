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

const spend = [
  { id: "opus", label: "Opus 5.5", tone: "primary" as const, values: many(30, (i) => 0.2 + ((i * 7) % 5) / 10) },
  { id: "sonnet", label: "Sonnet 5.5", tone: "agent" as const, values: many(30, (i) => 0.1 + ((i * 3) % 4) / 20) },
  { id: "haiku", label: "Haiku 5.5", tone: "ok" as const, values: many(30, (i) => 0.02 + ((i * 5) % 3) / 50) },
]
const weekSpend = spend.map((s) => Object.assign({}, s, { values: s.values.slice(0, 7) }))
const dollars = (value: number) => `$${value.toFixed(2)}`

export const StackedBars: Story = {
  args: {
    kind: "stacked-bar",
    values: undefined,
    series: spend,
    labels: many(30, (i) => `Day ${i + 1}`),
    label: "Estimated spend per day by model",
    format: dollars,
    startLabel: "30 days ago",
    endLabel: "Today",
  },
  render: (args) => (
    <div className="w-120 max-w-full">
      <WidgetChart {...args} className="h-37.5" />
    </div>
  ),
}

export const StackedInCard: Story = {
  args: { ...StackedBars.args, series: weekSpend, labels: days },
}

export const StackedEmpty: Story = { args: { kind: "stacked-bar", values: undefined, series: [] } }

export const StackedAllZero: Story = {
  args: { kind: "stacked-bar", values: undefined, series: [{ id: "a", label: "Local model", values: [0, 0, 0] }] },
}

export const StackedManyBars: Story = {
  args: {
    kind: "stacked-bar",
    values: undefined,
    series: many(12, (k) => ({ id: `s${k}`, label: `Series ${k + 1}`, values: many(500, (i) => ((i + k) * 13) % 7) })),
    label: "Capped at 96 bars and 8 series",
  },
}

export const StackedRightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: { ...StackedInCard.args, startLabel: "قبل 7 أيام", endLabel: "اليوم", label: "الإنفاق اليومي" },
}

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
