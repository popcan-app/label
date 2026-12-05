import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { KeyRound, X } from "lucide-react"
import { fn } from "storybook/test"
import { OptionPrompt } from "./option-prompt"

const options = [
  { value: "spring24", label: "SPRING24", description: "From a note on 2 March", mono: true },
  { value: "bread20", label: "BREAD20", description: "From a receipt photo", mono: true },
  { value: "skip", label: "Skip this promo" },
]

const meta = {
  title: "Components/Inbox/OptionPrompt",
  component: OptionPrompt,
  args: {
    label: "Which coupon code should I use?",
    options,
    onSubmit: fn(),
    onChoiceChange: fn(),
  },
  decorators: [(Story) => <div className="w-[32rem] max-w-full">{Story()}</div>],
} satisfies Meta<typeof OptionPrompt>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const instantOptions = [
  { value: "spring24", label: "SPRING24", mono: true, icon: <KeyRound aria-hidden /> },
  { value: "bread20", label: "BREAD20", mono: true, icon: <KeyRound aria-hidden /> },
  { value: "skip", label: "Skip this promo", icon: <X aria-hidden /> },
]

export const Instant: Story = { args: { variant: "instant", options: instantOptions } }

export const InstantDisabled: Story = {
  args: {
    variant: "instant",
    options: instantOptions,
    disabled: true,
    disabledReason: "This question expired before anyone answered.",
  },
}

export const Chosen: Story = { args: { defaultChoice: { kind: "option", value: "bread20" } } }

export const CustomAnswer: Story = { args: { allowCustom: true, defaultChoice: { kind: "custom" } } }

export const Submitting: Story = {
  args: { defaultChoice: { kind: "option", value: "spring24" }, submitting: true },
}

export const Failed: Story = {
  args: {
    defaultChoice: { kind: "option", value: "spring24" },
    error: "The agent stopped before your answer arrived.",
  },
}

export const Disabled: Story = {
  args: { disabled: true, disabledReason: "This question expired before anyone answered." },
}

export const NoOptions: Story = { args: { options: [], allowCustom: true } }

export const ManyOptions: Story = {
  args: {
    options: many(30, (i) => ({ value: `code-${i}`, label: `CODE${i + 1}`, mono: true })),
    maxOptions: 12,
  },
}

export const ModelTextStaysText: Story = {
  args: {
    options: [
      { value: "a", label: '<img src=x onerror="alert(1)">' },
      { value: "b", label: "‮SPRING24‬ override" },
      { value: "c", label: text.unbroken, mono: true },
    ],
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <OptionPrompt
        {...args}
        allowCustom
        customLabel={text.long}
        options={[{ value: "long", label: text.long, description: text.unbroken }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <OptionPrompt
        {...args}
        label="أي رمز أستخدم؟"
        submitLabel="إرسال"
        options={[
          { value: "a", label: "الرمز الأول" },
          { value: "b", label: "تخطي العرض" },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <OptionPrompt {...args} defaultChoice={{ kind: "option", value: "spring24" }} />
    </LookGrid>
  ),
}
