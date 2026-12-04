import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { OwnerPromptCard } from "./owner-prompt-card"

const now = Date.UTC(2026, 11, 4, 14, 3, 0)

const options = [
  { value: "spring24", label: "SPRING24", mono: true },
  { value: "bread20", label: "BREAD20", mono: true },
  { value: "skip", label: "Skip this promo" },
]

const meta = {
  title: "Components/Inbox/OwnerPromptCard",
  component: OwnerPromptCard,
  args: {
    variant: "choose",
    title: "Which coupon code should I use?",
    description: "One promotion needs a code. I found two in your notes.",
    requester: "Claude via MCP",
    device: "Pixel-ish 6.1″",
    options,
    now,
    expiresAt: now + 15 * 60_000,
    onChoose: fn(),
    onConfirm: fn(),
    onCancel: fn(),
    onSubmitText: fn(),
  },
  decorators: [(Story) => <div className="w-[32rem] max-w-full">{Story()}</div>],
} satisfies Meta<typeof OwnerPromptCard>

export default meta
type Story = StoryObj<typeof meta>

export const Choose: Story = {}

export const ChooseWithCustom: Story = { args: { allowCustom: true } }

export const Confirm: Story = {
  args: {
    variant: "confirm",
    title: "Delete 12 old screenshots?",
    description: "They are older than 30 days and not in any album.",
    confirmLabel: "Delete",
    options: undefined,
  },
}

export const Input: Story = {
  args: {
    variant: "input",
    title: "What name should go on the booking?",
    description: undefined,
    inputLabel: "Name on the booking",
    placeholder: "Name",
    submitLabel: "Send",
  },
}

export const NoExpiry: Story = { args: { expiresAt: undefined, now: undefined } }

export const Pending: Story = { args: { variant: "confirm", pending: true } }

export const Failed: Story = { args: { variant: "input", error: "The agent is no longer waiting for this answer." } }

export const ExpiredChoose: Story = { args: { expiresAt: now - 1 } }

export const ExpiredConfirm: Story = { args: { variant: "confirm", expiresAt: now - 1 } }

export const ExpiredInput: Story = { args: { variant: "input", expiresAt: now - 1 } }

export const NoOptions: Story = { args: { options: [] } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <OwnerPromptCard
        {...args}
        title={text.long}
        description={`${text.long} ${text.unbroken}`}
        requester={text.unbroken}
        options={[{ value: "x", label: text.unbroken }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <OwnerPromptCard
        {...args}
        variant="confirm"
        title="حذف اللقطات القديمة؟"
        description={undefined}
        requester="الوكيل المدمج"
        confirmLabel="حذف"
        cancelLabel="إلغاء"
        expiresLabel={(remaining) => `ينتهي خلال ${remaining}`}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <OwnerPromptCard {...args} variant="confirm" />
    </LookGrid>
  ),
}
