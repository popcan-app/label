import { LookGrid, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ScheduleEditor } from "./schedule-editor"

const now = Date.UTC(2026, 11, 4, 12, 30)

const meta = {
  title: "Components/Tasks/ScheduleEditor",
  component: ScheduleEditor,
  args: {
    now,
    offsetMinutes: 120,
    timeZoneLabel: "UTC+2",
    defaultValue: { kind: "interval", every: 2, unit: "hours" },
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof ScheduleEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Interval: Story = {}

export const Daily: Story = { args: { defaultValue: { kind: "daily", at: 8 * 60 } } }

export const WithSummary: Story = {
  args: { defaultValue: { kind: "interval", every: 2, unit: "hours" }, summary: "Every 2 hours, 08:00–20:00" },
}

export const Weekly: Story = { args: { defaultValue: { kind: "weekly", days: [1, 3, 5], at: 9 * 60 } } }

export const WeeklyNoDays: Story = { args: { defaultValue: { kind: "weekly", days: [], at: 9 * 60 } } }

export const Cron: Story = { args: { defaultValue: { kind: "cron", expression: "*/30 8-20 * * 1-5" } } }

export const CronInvalid: Story = { args: { defaultValue: { kind: "cron", expression: "61 25 * * MON" } } }

export const CronNeverRuns: Story = { args: { defaultValue: { kind: "cron", expression: "0 0 31 2 *" } } }

export const IntervalInvalid: Story = { args: { defaultValue: { kind: "interval", every: 0, unit: "minutes" } } }

export const IntervalWindow: Story = {
  args: {
    defaultValue: {
      kind: "interval",
      every: 2,
      unit: "hours",
      window: { from: 8 * 60, to: 20 * 60, days: [1, 2, 3, 4, 5] },
    },
  },
}

export const IntervalWindowInvalid: Story = {
  args: {
    defaultValue: { kind: "interval", every: 30, unit: "minutes", window: { from: 20 * 60, to: 8 * 60, days: [] } },
  },
}

const events = [
  { id: "apk-installed", label: "A new APK is installed" },
  { id: "device-boot", label: "A device boots" },
  { id: "parcel", label: "A parcel arrives" },
  { id: "long", label: "A message from an unknown number that mentions a one-time code arrives on any line" },
]

export const OnEvent: Story = { args: { events, defaultValue: { kind: "event", event: "apk-installed" } } }

export const OnEventUnpicked: Story = { args: { events, defaultValue: { kind: "event", event: "" } } }

export const OnEventNoEvents: Story = { args: { events: [], defaultValue: { kind: "event", event: "apk-installed" } } }

export const Disabled: Story = { args: { disabled: true } }

export const SundayFirst: Story = {
  args: { firstDayOfWeek: 0, defaultValue: { kind: "weekly", days: [0, 6], at: 10 * 60 } },
}

export const LongCron: Story = {
  render: (args) => (
    <Narrow width={240}>
      <ScheduleEditor
        {...args}
        defaultValue={{ kind: "cron", expression: "0,5,10,15,20,25,30,35,40,45,50,55 0-23/2 1,8,15,22,29 1-12 0-6" }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ScheduleEditor
        {...args}
        defaultValue={{ kind: "weekly", days: [0, 4], at: 7 * 60 }}
        weekdayLabels={["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"]}
        firstDayOfWeek={0}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ScheduleEditor {...args} defaultValue={{ kind: "weekly", days: [1, 3], at: 9 * 60 }} />
    </LookGrid>
  ),
}
