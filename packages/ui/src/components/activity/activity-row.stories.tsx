import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { NotebookPen, ShoppingBag, X } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { AppIcon } from "../launcher/app-icon"
import { QueueRow, ScheduleRow } from "./activity-row"

const icons = {
  notes: <AppIcon name="Notewise" color="yellow" size="sm" />,
  shop: <AppIcon name="Test Shop" color="violet" size="sm" />,
  glyph: <NotebookPen />,
  cart: <ShoppingBag />,
}
const remove = (
  <IconButton label="Remove from queue" size="sm" onClick={fn()}>
    <X />
  </IconButton>
)
const now = Date.UTC(2026, 11, 4, 12, 30)

const meta = {
  title: "Components/Activity/QueueRow",
  component: QueueRow,
  args: { icon: icons.notes, label: "Notewise: weekly digest", description: "Tablet 11″", position: "next" },
  render: (args) => (
    <ul className="grid">
      <QueueRow {...args} />
    </ul>
  ),
  decorators: [(Story) => <div className="w-64 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof QueueRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = { args: { action: remove } }

export const GlyphIcon: Story = { args: { icon: icons.glyph } }

export const NoIconNoPosition: Story = { args: { icon: undefined, position: undefined, description: undefined } }

export const Schedule: Story = {
  render: () => (
    <ul className="grid">
      <ScheduleRow label="Daily backup" description="All devices" time="18:00" />
      <ScheduleRow label="Update to image 16.2" description="Lab server" at={Date.UTC(2026, 11, 5, 4, 0)} now={now} />
      <ScheduleRow label="Weekly cleanup" at={Date.UTC(2026, 11, 8, 3, 0)} now={now} />
      <ScheduleRow label="Monthly report" at={Date.UTC(2027, 0, 1, 9, 0)} now={now} />
      <ScheduleRow label="Missed run" at={Date.UTC(2026, 11, 4, 4, 0)} now={now} />
      <ScheduleRow label="Tokyo time" at={Date.UTC(2026, 11, 4, 23, 0)} now={now} timeZone="Asia/Tokyo" />
    </ul>
  ),
}

export const Many: Story = {
  render: (args) => (
    <ul className="grid">
      {many(12, (index) => (
        <QueueRow key={index} {...args} label={`Queued task ${index + 1}`} position={`#${index + 1}`} />
      ))}
    </ul>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <ul>
        <QueueRow {...args} label={text.long} description={text.unbroken} position={text.unbroken} />
        <ScheduleRow label={text.unbroken} description={text.long} time={text.long} />
      </ul>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <ul dir="rtl" className="grid">
      <QueueRow {...args} label="ملخص أسبوعي" description="الجهاز اللوحي" position="التالي" />
      <ScheduleRow label="نسخ احتياطي يومي" time="18:00" />
    </ul>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ul>
        <QueueRow {...args} icon={icons.shop} />
        <QueueRow {...args} icon={icons.cart} label="Test Shop: smoke test 0.9.0" position="2nd" />
        <ScheduleRow label="Daily backup" time="18:00" />
      </ul>
    </LookGrid>
  ),
}
