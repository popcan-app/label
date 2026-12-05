import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { PermissionsDelta } from "./permissions-delta"

const meta = {
  title: "Components/PermissionsDelta",
  component: PermissionsDelta,
  args: {
    added: [
      { id: "devices.use", label: "Use devices", description: "Tap, type and read the screen", risky: true },
      { id: "files.read", label: "Read files", description: "Files the owner shared with skills" },
    ],
    removed: [{ id: "mail.send", label: "Send mail" }],
    unchanged: [
      { id: "calendar.read", label: "Read the calendar" },
      { id: "contacts.read", label: "Read contacts" },
      { id: "notes.write", label: "Write notes" },
    ],
    onUnchangedOpenChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof PermissionsDelta>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const UnchangedOpen: Story = { args: { defaultUnchangedOpen: true } }

export const OnlyAdded: Story = { args: { removed: [], unchanged: [] } }

export const OnlyRemoved: Story = { args: { added: [], unchanged: [] } }

export const ManyRisky: Story = {
  args: {
    added: [
      { id: "devices.use", label: "Use devices", risky: true },
      { id: "vault.bound", label: "Read vault entries bound to it", risky: true },
      { id: "sms.read", label: "Read SMS codes", risky: true },
    ],
  },
}

export const Empty: Story = { args: { added: [], removed: [], unchanged: [] } }

export const EmptyWithUnchanged: Story = { args: { added: [], removed: [] } }

export const ManyItems: Story = {
  args: {
    added: many(30, (index) => ({ id: `a${index}`, label: `Permission ${index + 1}`, risky: index % 7 === 0 })),
    removed: many(12, (index) => ({ id: `r${index}`, label: `Old permission ${index + 1}` })),
    unchanged: many(40, (index) => ({ id: `u${index}`, label: `Kept permission ${index + 1}` })),
    maxItems: 10,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <PermissionsDelta
        {...args}
        added={[{ id: "long", label: text.unbroken, description: text.long, risky: true }]}
        removed={[{ id: "long-r", label: text.long }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PermissionsDelta
        {...args}
        added={[{ id: "devices.use", label: "استخدام الأجهزة", risky: true }]}
        removed={[{ id: "mail.send", label: "إرسال البريد" }]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PermissionsDelta {...args} />
    </LookGrid>
  ),
}
