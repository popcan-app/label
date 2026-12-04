import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Meter } from "../meter"
import { KpiTile, Sparkline } from "./kpi-tile"

const trend = [12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45]

const quota = <Meter value={48.2} max={120} label="Quota used" valueText="48.2 of 120 GB" className="mt-1.5" />

const meta = {
  title: "Components/Backups/KpiTile",
  component: KpiTile,
  args: {
    label: "Stored",
    value: "48.2 GB",
    hint: "this week",
    delta: { value: "+1.2 GB", direction: "up", tone: "warn" },
    trend,
    trendLabel: "Stored size, last 11 days, rising",
  },
  decorators: [(Story) => <div className="w-56 max-w-full">{Story()}</div>],
} satisfies Meta<typeof KpiTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Down: Story = {
  args: { label: "Failures", value: "1", delta: { value: "−3", direction: "down", tone: "ok" }, tone: "ok" },
}

export const Flat: Story = {
  args: {
    label: "Restores",
    value: "2",
    hint: "this month",
    delta: { value: "0", direction: "flat" },
    trend: [2, 2, 2, 2, 2],
  },
}

export const WithMeter: Story = {
  args: { delta: undefined, trend: undefined, hint: "of 120 GB quota", children: quota },
}

export const NoTrend: Story = { args: { trend: [], delta: undefined, value: "Today 04:00", hint: "all devices" } }

export const BrokenData: Story = { args: { trend: [3, Number.NaN, 5, 4, Number.POSITIVE_INFINITY, 6, 7] } }

export const Loading: Story = { args: { loading: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={160}>
      <KpiTile {...args} label={text.long} value={text.unbroken} hint={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <KpiTile {...args} label="مخزن" />
    </div>
  ),
}

export const Row: Story = {
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
      <KpiTile {...args} />
      <KpiTile label="Last backup" value="Today 04:00" hint="all devices, 2 min" />
      <KpiTile label="Next" value="Today 18:00" hint="daily task" />
      <KpiTile label="Restores" value="2" hint="this month" />
    </div>
  ),
  decorators: [(Story) => <div className="w-[40rem] max-w-full">{Story()}</div>],
}

export const SparklineOnly: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Sparkline values={trend} tone="ok" label="Rising" />
      <Sparkline values={trend.toReversed()} tone="danger" area={false} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <KpiTile {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
