import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { DropdownMenuItem } from "../dropdown-menu"
import { AccountCard } from "./account-card"

const meta = {
  title: "Components/Comms/AccountCard",
  component: AccountCard,
  args: {
    name: "Personal",
    address: "alex@example.com",
    kind: "IMAP · SMTP",
    accent: "primary",
    status: "Synced 2 min ago",
    onReconnect: fn(),
    onRemove: fn(),
    menuItems: (
      <>
        <DropdownMenuItem onSelect={fn()}>Edit</DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>Folders to sync</DropdownMenuItem>
      </>
    ),
  },
  decorators: [(Story, context) => (context.parameters.wide ? Story() : <div className="max-w-72">{Story()}</div>)],
} satisfies Meta<typeof AccountCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SignInFailed: Story = {
  args: {
    name: "Old mailbox",
    address: "alex.old@example.net",
    kind: "IMAP",
    accent: "warn",
    error: "Password rejected 2 days ago",
  },
}

export const Minimal: Story = {
  args: { kind: undefined, status: undefined, onRemove: undefined, menuItems: undefined },
}

export const Disabled: Story = { args: { disabled: true, error: "Password rejected 2 days ago" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <AccountCard
        {...args}
        name={text.long}
        address={`${text.unbroken}@example.com`}
        kind={text.long}
        error={text.long}
      />
    </Narrow>
  ),
}

export const ManyAccounts: Story = {
  parameters: { wide: true },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-2.5">
      {many(9, (index) => (
        <AccountCard key={index} {...args} name={`Mailbox ${index + 1}`} address={`box${index + 1}@example.com`} />
      ))}
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AccountCard {...args} name="شخصي" status="تمت المزامنة قبل دقيقتين" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AccountCard {...args} />
      <AccountCard {...args} error="Password rejected 2 days ago" />
    </LookGrid>
  ),
}
