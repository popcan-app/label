import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AnsweredBanner } from "./answered-banner"

const at = Date.UTC(2026, 11, 4, 14, 12, 0)

const meta = {
  title: "Components/Inbox/AnsweredBanner",
  component: AnsweredBanner,
  args: { outcome: "allowed", who: "You", answer: "once", at, detail: "The agent continued." },
  decorators: [(Story) => <div className="w-[32rem] max-w-full">{Story()}</div>],
} satisfies Meta<typeof AnsweredBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Allowed: Story = {}

export const Denied: Story = {
  args: { outcome: "denied", answer: undefined, detail: "The agent skipped this step." },
}

export const Answered: Story = {
  args: { outcome: "answered", who: "Alex", verb: "chose", answer: "SPRING24", detail: undefined },
}

export const Expired: Story = {
  args: { outcome: "expired", who: undefined, answer: undefined, detail: "Nobody answered in time." },
}

export const TimeZone: Story = { args: { timeZone: "Asia/Tokyo" } }

export const NoTime: Story = { args: { at: undefined } }

export const ModelTextStaysText: Story = {
  args: { outcome: "answered", answer: '<img src=x onerror="alert(1)"> ‮SPRING24', detail: undefined },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <AnsweredBanner {...args} who={text.long} answer={text.unbroken} detail={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AnsweredBanner {...args} who="أنت" verb="سمحت" answer="مرة واحدة" detail="تابع الوكيل." />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AnsweredBanner {...args} />
      <AnsweredBanner {...args} outcome="denied" />
    </LookGrid>
  ),
}
