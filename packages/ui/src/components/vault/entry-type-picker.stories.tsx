import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import type { VaultKind } from "./vault"
import { EntryTypePicker, type EntryTypeOption } from "./entry-type-picker"

const riskTag = (
  <Tag tone="warn" size="sm">
    At your risk
  </Tag>
)

const options: EntryTypeOption[] = [
  { kind: "password", label: "Login", description: "Username and password for a site or app" },
  { kind: "otp", label: "One-time code", description: "Codes from a 2FA secret or QR" },
  { kind: "persona", label: "Persona", description: "Name, emails, phones and addresses", end: riskTag },
  { kind: "card", label: "Bank card", description: "Number, expiry and holder", end: riskTag },
  { kind: "note", label: "Note", description: "Plain text for agents and scripts" },
  { kind: "key", label: "API key", description: "A token a script sends to a service" },
]

const meta = {
  title: "Components/Vault/EntryTypePicker",
  component: EntryTypePicker,
  args: { label: "Entry type", options, defaultValue: "password", onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof EntryTypePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NothingChosen: Story = { args: { defaultValue: undefined, value: null } }

export const WithDisabled: Story = {
  args: {
    options: options.map((option) =>
      option.kind === "card" ? { ...option, disabled: true, description: "Turn on cards in settings first" } : option,
    ),
  },
}

export const Invalid: Story = { args: { value: null, "aria-invalid": true } }

export const Disabled: Story = { args: { disabled: true } }

export const TwoOptions: Story = { args: { options: options.slice(0, 2) } }

export const NoOptions: Story = { args: { options: [] } }

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow width={240}>
      <EntryTypePicker
        {...args}
        options={[
          { kind: "note", label: text.long, description: text.unbroken },
          { kind: "key", label: text.unbroken, description: text.long, end: riskTag },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <EntryTypePicker
        {...args}
        label="نوع الإدخال"
        options={[
          { kind: "password", label: "تسجيل الدخول", description: "اسم المستخدم وكلمة المرور" },
          { kind: "card", label: "بطاقة مصرفية", description: "الرقم وتاريخ الانتهاء", end: riskTag },
        ]}
      />
    </div>
  ),
}

function PickingDemo() {
  const [kind, setKind] = useState<VaultKind>("persona")
  return (
    <div className="grid gap-2">
      <EntryTypePicker label="Entry type" options={options} value={kind} onValueChange={setKind} />
      <p className="text-sm text-muted-foreground">Chosen: {kind}</p>
    </div>
  )
}

export const Interactive: Story = { render: () => <PickingDemo /> }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <EntryTypePicker {...args} options={options.slice(0, 4)} />
    </LookGrid>
  ),
}
