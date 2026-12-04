import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Field } from "./field"
import { Slider } from "./slider"

const percent = (value: number[]) => `${value[0] ?? 0}%`
const range = (value: number[]) => `${value[0] ?? 0}–${value[1] ?? 0} MB`
const percentText = (value: number) => `${value} percent`
const rangeLabels = ["Minimum", "Maximum"] as const

const meta = {
  title: "Components/Slider",
  component: Slider,
  args: { label: "Volume", defaultValue: [40], onValueChange: fn(), onValueCommit: fn() },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithValue: Story = {
  args: { valueLabel: percent, valueText: percentText },
}

export const InField: Story = {
  render: (args) => (
    <Field label="Battery level" description="What the device reports to apps.">
      <Slider {...args} label={undefined} valueLabel={percent} valueText={percentText} />
    </Field>
  ),
}

export const Range: Story = {
  render: (args) => (
    <Field label="Upload size">
      <Slider
        {...args}
        label={undefined}
        defaultValue={[64, 512]}
        min={0}
        max={1024}
        step={64}
        minStepsBetweenThumbs={1}
        thumbLabels={rangeLabels}
        valueLabel={range}
      />
    </Field>
  ),
}

export const Steps: Story = {
  args: { label: "Animation scale", min: 0, max: 2, step: 0.5, defaultValue: [1], valueLabel: (v) => `${v[0]}×` },
}

export const States: Story = {
  render: (args) => (
    <Stack>
      <Field label="Invalid" error="Too low for video calls.">
        <Slider {...args} label={undefined} defaultValue={[5]} valueLabel={percent} />
      </Field>
      <Field label="Disabled" description="The device is asleep." disabled>
        <Slider {...args} label={undefined} valueLabel={percent} />
      </Field>
      <Slider {...args} label="Empty" defaultValue={[]} valueLabel={percent} />
    </Stack>
  ),
}

export const Vertical: Story = {
  args: { orientation: "vertical", label: "Brightness" },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <Field label={text.long} description={text.unbroken}>
        <Slider {...args} label={undefined} valueLabel={percent} />
      </Field>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Field label="مستوى الصوت">
        <Slider {...args} dir="rtl" label={undefined} valueLabel={percent} />
      </Field>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Stack>
        <Slider {...args} valueLabel={percent} />
        <Slider {...args} label="Range" defaultValue={[20, 70]} thumbLabels={rangeLabels} />
      </Stack>
    </LookGrid>
  ),
}
