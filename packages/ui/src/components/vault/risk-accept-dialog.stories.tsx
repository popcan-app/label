import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { RiskAcceptDialog } from "./risk-accept-dialog"

const risks = [
  "Agents and scripts read the card number, expiry and CVC as plain text.",
  "A skill bound to a shop can pay without asking if you turn off approvals.",
  "Values are not encrypted on the server and are part of backups.",
]

const saveTrigger = <Button variant="primary">Save card</Button>
const plainTrigger = <Button>Save card</Button>

const meta = {
  title: "Components/Vault/RiskAcceptDialog",
  component: RiskAcceptDialog,
  args: {
    defaultOpen: true,
    title: "Keep a bank card in the vault?",
    description: "Everyday debit · ending in 4242",
    risksTitle: "What agents and scripts could do with it",
    risks,
    acknowledgement: "I understand that this card is kept unencrypted and agents can use it.",
    acceptLabel: "Keep the card",
    cancelLabel: "Cancel",
    disabledReason: "Tick the box to continue.",
    onAccept: fn(),
    onCancel: fn(),
    onOpenChange: fn(),
  },
} satisfies Meta<typeof RiskAcceptDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Persona: Story = {
  args: {
    title: "Keep personal data in the vault?",
    description: "Alex at home",
    risks: [
      "Agents fill your name, address and phone into forms on bound sites.",
      "Anything a site asks for may be sent there by an agent that has access.",
    ],
    acknowledgement: "I understand that agents can share these details with sites.",
    acceptLabel: "Keep the persona",
  },
}

export const Accepting: Story = { args: { accepting: true } }

export const NoRisksListed: Story = { args: { risks: [] } }

export const ManyRisks: Story = { args: { risks: many(20, (index) => `Risk number ${index + 1}: ${text.long}`) } }

export const LongText: Story = {
  args: { title: text.long, description: text.unbroken, acknowledgement: `${text.long} ${text.unbroken}` },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RiskAcceptDialog
        {...args}
        title="الاحتفاظ ببطاقة مصرفية؟"
        risks={["يمكن للوكلاء قراءة رقم البطاقة كنص عادي."]}
        acknowledgement="أفهم أن البطاقة محفوظة بدون تشفير."
        acceptLabel="احتفظ بالبطاقة"
        cancelLabel="إلغاء"
      />
    </div>
  ),
}

function AcceptDemo() {
  const [open, setOpen] = useState(false)
  const [kept, setKept] = useState(false)
  return (
    <div className="grid justify-items-start gap-2">
      <RiskAcceptDialog
        open={open}
        onOpenChange={setOpen}
        trigger={saveTrigger}
        title="Keep a bank card in the vault?"
        risksTitle="What agents and scripts could do with it"
        risks={risks}
        acknowledgement="I understand that this card is kept unencrypted and agents can use it."
        acceptLabel="Keep the card"
        onAccept={() => {
          setKept(true)
          setOpen(false)
        }}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {kept ? "Card saved." : "Not saved yet."}
      </p>
    </div>
  )
}

export const Interactive: Story = { args: { defaultOpen: false }, render: () => <AcceptDemo /> }

export const AllLooks: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <LookGrid>
      <RiskAcceptDialog {...args} trigger={plainTrigger} />
    </LookGrid>
  ),
}
