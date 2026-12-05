import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { MailAccountSettings, type MailAccountSettingsValue } from "./mail-account-settings"

const value: MailAccountSettingsValue = {
  displayName: "Alex Example",
  signature: "Alex\nSent from my own server",
  aliases: ["hello@example.com", "alex+shop@example.com"],
}

const meta = {
  title: "Components/Comms/MailAccountSettings",
  component: MailAccountSettings,
  args: { title: "Personal", address: "alex@example.com", value, onChange: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof MailAccountSettings>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [state, setState] = useState(value)
  return (
    <MailAccountSettings title="Personal" address="alex@example.com" value={state} onChange={setState} aliasLimit={4} />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const NoAliases: Story = { args: { value: { ...value, aliases: [], signature: "" } } }

export const Disabled: Story = { args: { disabled: true } }

export const ManyAliases: Story = {
  args: { value: { ...value, aliases: many(20, (index) => `alias-${index}@example.com`) } },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={280}>
      <MailAccountSettings
        {...args}
        address={`${text.unbroken}@example.com`}
        value={{ displayName: text.long, signature: text.long, aliases: [`${text.unbroken}@example.org`] }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MailAccountSettings {...args} value={{ ...value, displayName: "أليكس" }} labels={{ signature: "التوقيع" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <MailAccountSettings {...args} />
    </LookGrid>
  ),
}
