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

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ReplyComposer {...args} defaultValue="See you at seven" />
    </LookGrid>
  ),
}
