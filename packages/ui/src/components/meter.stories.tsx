import { LookGrid, Stack } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Meter, Progress } from "./meter"

const meta = {
  title: "Components/Meter",
  component: Meter,
  args: { value: 38, max: 200, label: "Shared folder storage", valueText: "38 of 200 GB" },
  argTypes: {
    tone: { control: "inline-radio", options: ["primary", "agent", "ok", "warn", "danger"] },
    value: { control: { type: "range", min: 0, max: 200 } },
  },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Meter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Thresholds: Story = {
  render: (args) => (
    <Stack>
      {[20, 70, 85, 97, 0, 140].map((value) => (
        <Meter
          key={value}
          {...args}
          value={value}
          max={100}
          valueText={`${value}%`}
          thresholds={{ warn: 0.8, danger: 0.95 }}
        />
      ))}
    </Stack>
  ),
}

export const Tones: Story = {
  render: (args) => (
    <Stack>
      {(["primary", "agent", "ok", "warn", "danger"] as const).map((tone) => (
        <Meter key={tone} {...args} tone={tone} />
      ))}
    </Stack>
  ),
}

export const ProgressBar: Story = {
  render: () => (
    <Stack>
      <Progress value={0} label="Upload" valueText="Starting" />
      <Progress value={62} label="Upload" valueText="62%" />
      <Progress value={100} label="Upload" tone="ok" valueText="Done" />
      <Progress value={null} label="Restoring backup" />
    </Stack>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Stack>
        <Meter {...args} />
        <Progress value={30} label="تحميل" />
      </Stack>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Stack>
        <Meter {...args} />
        <Meter {...args} value={190} thresholds={{ warn: 0.8, danger: 0.9 }} />
      </Stack>
    </LookGrid>
  ),
}
