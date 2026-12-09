import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { NoticeItem, NoticeList } from "./notice-list"

const meta = {
  title: "Components/NoticeList",
  component: NoticeItem,
  args: {
    status: "warn",
    statusLabel: "Needs attention",
    action: "Fix",
    href: "#",
    children: "12 photos are left out of the album: their files can’t be read.",
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof NoticeItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <NoticeList>
      <NoticeItem {...args} />
    </NoticeList>
  ),
}

export const Mixed: Story = {
  render: () => (
    <NoticeList>
      <NoticeItem status="warn" statusLabel="Needs attention" action="Fix" href="#">
        12 photos are left out of the album: their files can’t be read.
      </NoticeItem>
      <NoticeItem status="off" action="Details" onSelect={fn()}>
        The library card is valid until 9 Mar 2027. Renew 30 days before.
      </NoticeItem>
      <NoticeItem status="error" statusLabel="Failed">
        The newsletter draft couldn’t be saved. Try again in a minute.
      </NoticeItem>
      <NoticeItem status="ok" action="Open" href="#">
        Every chapter has a cover.
      </NoticeItem>
    </NoticeList>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow width={260}>
      <NoticeList>
        <NoticeItem status="warn" action={text.long} href="#">
          {text.long} {text.unbroken}
        </NoticeItem>
      </NoticeList>
    </Narrow>
  ),
}

export const Many: Story = {
  render: () => (
    <NoticeList>
      {many(12, (index) => (
        <NoticeItem key={index} status={index % 2 ? "off" : "warn"} action="Open" onSelect={fn()}>
          Reminder {index + 1}: return the borrowed book.
        </NoticeItem>
      ))}
    </NoticeList>
  ),
}

export const Empty: Story = { render: () => <NoticeList /> }

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <NoticeList>
        <NoticeItem status="warn" action="Fix" href="#">
          12 photos are left out of the album.
        </NoticeItem>
        <NoticeItem status="ok">Every chapter has a cover.</NoticeItem>
      </NoticeList>
    </LookGrid>
  ),
}
