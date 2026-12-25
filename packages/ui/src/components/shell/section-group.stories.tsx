import { LookGrid, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Calendar, CreditCard, File, Folder, KeyRound, Mail, MessageSquare, Users } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { SourceList } from "../source-list"
import { SectionGroup, type SectionGroupProps, type ShellSection } from "./section-group"

const sections: ShellSection[] = [
  { id: "wallet", label: "Wallet", icon: <CreditCard /> },
  { id: "mail", label: "Mail", icon: <Mail /> },
  {
    id: "messages",
    label: "Calls and messages",
    icon: <MessageSquare />,
    count: 2,
    countLabel: "2 unread",
    status: { status: "busy", label: "Waiting for a call" },
  },
  { id: "contacts", label: "Contacts", icon: <Users /> },
  { id: "calendar", label: "Calendar", icon: <Calendar /> },
  { id: "files", label: "Files", icon: <Folder /> },
  { id: "stash", label: "Stash", icon: <KeyRound /> },
  { id: "pages", label: "Pages", icon: <File /> },
]

const usual = sections.map(({ id }) => id).filter((id) => id !== "pages")

function Demo(args: Partial<SectionGroupProps>) {
  const [pinned, setPinned] = useState<readonly string[]>(args.pinned ?? usual)
  const [current, setCurrent] = useState(args.current)
  return (
    <SourceList label="Sections">
      <SectionGroup
        label="Yours"
        sections={sections}
        {...args}
        pinned={pinned}
        onPinnedChange={setPinned}
        current={current}
        onOpen={setCurrent}
      />
    </SourceList>
  )
}

const meta = {
  title: "Components/SectionGroup",
  component: SectionGroup,
  args: { label: "Yours", sections, pinned: usual, onPinnedChange: fn(), current: "wallet" },
  render: (args) => <Demo {...args} />,
  decorators: [(Story) => <div className="w-66 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof SectionGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MoreOpen: Story = { args: { defaultMoreOpen: true } }

export const CurrentNotPinned: Story = { args: { current: "pages" } }

export const NothingPinned: Story = { args: { pinned: [], current: undefined } }

export const LongText: Story = {
  args: {
    sections: [
      { id: "long", label: text.long, icon: <File />, count: 12_345, countLabel: "12345 new" },
      { id: "id", label: text.unbroken, icon: <File />, status: { status: "error", label: "Failed" } },
    ],
    pinned: ["long", "id"],
    defaultMoreOpen: true,
  },
}

export const RightToLeft: Story = { decorators: [(Story) => <div dir="rtl">{Story()}</div>] }

export const LargeText: Story = { args: { defaultMoreOpen: true }, globals: { density: "large" } }

export const Looks: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <LookGrid>
      <Demo {...args} />
    </LookGrid>
  ),
}
