import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ReplyComposer } from "./reply-composer"

const meta = {
  title: "Components/Inbox/ReplyComposer",
  component: ReplyComposer,
  args: {
    label: "Reply",
    placeholder: "Reply as you through Chat",
    note: "Sent with the notification's reply action on Pixel-ish 6.1″.",
    onSend: fn(),
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof ReplyComposer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithText: Story = { args: { defaultValue: "See you at seven" } }

export const Sending: Story = { args: { defaultValue: "See you at seven", sending: true } }

export const Failed: Story = {
  args: { defaultValue: "See you at seven", error: "The app did not accept the reply. Try again." },
}

export const Disabled: Story = {
  args: { disabled: true, disabledReason: "The device is asleep. Wake it to reply." },
}

export const NoNote: Story = { args: { note: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <ReplyComposer {...args} sendLabel={text.long} defaultValue={text.unbroken} note={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ReplyComposer {...args} label="رد" placeholder="اكتب ردك" sendLabel="إرسال" note={undefined} />
    </div>
  ),
}

const inlineArgs = {
  label: "Message",
  variant: "inline" as const,
  from: "From +1 555 0101",
  placeholder: "Text message",
  note: undefined,
  onAssist: fn(),
}

export const Inline: Story = { args: inlineArgs }

export const InlineWithText: Story = { args: { ...inlineArgs, defaultValue: "Thanks, got it!" } }

export const InlineSending: Story = { args: { ...inlineArgs, defaultValue: "Thanks, got it!", sending: true } }

export const InlineFailed: Story = {
  args: { ...inlineArgs, defaultValue: "Thanks, got it!", error: "The provider did not accept the message." },
}

export const InlineNoSms: Story = {
  args: {
    ...inlineArgs,
    from: "From alex@sip.example",
    placeholder: "This line can't send SMS",
    disabled: true,
    disabledReason: "This line has no SMS.",
  },
}

export const InlineNoAssist: Story = { args: { ...inlineArgs, onAssist: undefined } }

export const InlineLongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <ReplyComposer {...args} {...inlineArgs} from={text.unbroken} sendLabel={text.long} defaultValue={text.long} />
    </Narrow>
  ),
}

export const InlineRightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ReplyComposer
        {...args}
        {...inlineArgs}
        label="رسالة"
        from="من ‎+1 555 0101"
        placeholder="رسالة نصية"
        sendLabel="إرسال"
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid gap-3">
        <ReplyComposer {...args} defaultValue="See you at seven" />
        <ReplyComposer {...args} {...inlineArgs} />
      </div>
    </LookGrid>
  ),
}
