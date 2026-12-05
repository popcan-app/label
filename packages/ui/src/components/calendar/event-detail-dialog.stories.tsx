import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { EventDetail, EventDetailDialog, type CalendarEventDetail } from "./event-detail-dialog"
import { storyAt, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"

const review: CalendarEventDetail = {
  id: "review",
  title: "Design review: device stage",
  calendar: "Work",
  source: "Phone 6.1″",
  deviceId: "phone",
  location: "Room 4",
  notes: "Bring the stage mockups.\nAsk about the tablet frame.",
  start: storyAt(0, 13, 45),
  end: storyAt(0, 15, 0),
  tone: "primary",
}

const trip: CalendarEventDetail = {
  id: "trip",
  title: "Holiday trip",
  calendar: "Home",
  source: "Daily",
  deviceId: "daily",
  start: storyAt(17, 0),
  end: storyAt(20, 0),
  allDay: true,
  tone: "ok",
}

const meta = {
  title: "Components/Calendar/EventDetailDialog",
  component: EventDetail,
  args: { event: review, now: storyNow, timeZone: storyZone, onOpenOnDevice: fn() },
  decorators: [(Story) => <div className="max-w-md rounded-xl bg-surface p-4">{Story()}</div>],
} satisfies Meta<typeof EventDetail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InADialog: Story = {
  render: (args) => <EventDetailDialog {...args} onClose={fn()} />,
}

export const DeviceAsleep: Story = {
  args: { openDisabledReason: "Phone 6.1″ is asleep. Wake it from Devices to open the event." },
}

export const Opening: Story = { args: { opening: true } }

export const AllDay: Story = { args: { event: trip } }

export const ZoneName: Story = { args: { zoneLabel: "Central European Time" } }

export const Minimal: Story = {
  args: {
    event: { id: "call", title: "Call parents", start: storyAt(0, 18, 0), end: storyAt(0, 18, 30) },
    onOpenOnDevice: undefined,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <EventDetail
        {...args}
        event={{
          ...review,
          title: text.long,
          location: text.unbroken,
          calendar: text.long,
          source: text.unbroken,
          notes: `${text.long}\n${text.unbroken}`,
        }}
        openDisabledReason={text.long}
      />
    </Narrow>
  ),
}

export const Hostile: Story = {
  args: { event: { ...storyHostile, notes: storyHostile.title, deviceId: "phone" } },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <EventDetail
        {...args}
        event={{ ...review, title: "مراجعة التصميم", location: "الغرفة 4", notes: "أحضر النماذج." }}
        labels={{
          when: "متى",
          location: "أين",
          calendar: "التقويم",
          device: "الجهاز",
          notes: "ملاحظات",
          openOnDevice: "افتح على الجهاز",
          readOnly: "مقروء من تقويم الجهاز.",
        }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <EventDetail {...args} />
    </LookGrid>
  ),
}
