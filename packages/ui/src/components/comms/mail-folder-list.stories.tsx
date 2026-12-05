import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { KeyRound, Package, Receipt, Shield } from "lucide-react"
import { fn } from "storybook/test"
import { MailFolderList, type MailFolderGroup } from "./mail-folder-list"

const inboxes: MailFolderGroup[] = [
  { id: "all", folders: [{ id: "all", name: "All inboxes", kind: "inbox", unread: 6 }] },
  {
    id: "boxes",
    label: "Mailboxes",
    folders: [
      { id: "me", name: "Personal", description: "alex@example.com", accent: "primary", unread: 4 },
      { id: "work", name: "Work", description: "alex@corp.example", accent: "ok", unread: 2 },
      {
        id: "old",
        name: "Old mailbox",
        description: "alex.old@example.net",
        accent: "warn",
        error: "Password rejected",
      },
    ],
  },
  {
    id: "labels",
    label: "Sorted by agents",
    folders: [
      { id: "code", name: "Codes", icon: <KeyRound />, tone: "ok", count: 1 },
      { id: "receipt", name: "Receipts", icon: <Receipt />, tone: "primary", count: 2 },
      { id: "ship", name: "Shipping", icon: <Package />, tone: "warn", count: 1 },
      { id: "alias", name: "Via aliases", icon: <Shield />, tone: "agent", count: 5 },
    ],
  },
]

const groups: MailFolderGroup[] = [
  { id: "all", folders: [{ id: "all", name: "All inboxes", kind: "inbox", unread: 6 }] },
  {
    id: "personal",
    label: "Personal",
    folders: [
      { id: "p-inbox", name: "Inbox", kind: "inbox", unread: 4, description: "alex@example.com" },
      { id: "p-drafts", name: "Drafts", kind: "drafts" },
      { id: "p-sent", name: "Sent", kind: "sent" },
      { id: "p-archive", name: "Archive", kind: "archive" },
      { id: "p-spam", name: "Spam", kind: "spam", unread: 23, unreadLabel: "23 unread" },
      { id: "p-trash", name: "Trash", kind: "trash" },
    ],
  },
  {
    id: "old",
    label: "Old mailbox",
    folders: [{ id: "o-inbox", name: "Inbox", kind: "inbox", error: "Password rejected 2 days ago" }],
  },
]

const meta = {
  title: "Components/Comms/MailFolderList",
  component: MailFolderList,
  args: { label: "Mailboxes", groups: inboxes, selectedId: "all", onSelect: fn() },
  decorators: [(Story) => <div className="w-60 rounded-xl bg-background p-1.5">{Story()}</div>],
} satisfies Meta<typeof MailFolderList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Folders: Story = { args: { groups, selectedId: "p-inbox" } }

export const Disabled: Story = {
  args: {
    groups: [
      {
        id: "g",
        label: "Work",
        folders: [{ id: "w", name: "Inbox", kind: "inbox", disabled: true, description: "Syncing paused" }],
      },
    ],
  },
}

export const Empty: Story = { args: { groups: [{ id: "g", label: "Personal", folders: [] }] } }

export const ManyCapped: Story = {
  args: {
    maxFolders: 30,
    groups: [
      {
        id: "many",
        label: "Folders",
        folders: many(80, (i) => ({ id: `f${i}`, name: `Project ${i + 1}`, unread: i % 7 })),
      },
    ],
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <MailFolderList
        {...args}
        groups={[
          {
            id: "long",
            label: text.long,
            folders: [
              { id: "a", name: text.long, description: text.unbroken, unread: 1200 },
              { id: "b", name: text.unbroken, error: text.long },
            ],
          },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MailFolderList
        {...args}
        selectedId="r1"
        groups={[
          {
            id: "r",
            label: "شخصي",
            folders: [
              { id: "r1", name: "البريد الوارد", kind: "inbox", unread: 3 },
              { id: "r2", name: "المرسل", kind: "sent" },
            ],
          },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <MailFolderList {...args} />
    </LookGrid>
  ),
}
