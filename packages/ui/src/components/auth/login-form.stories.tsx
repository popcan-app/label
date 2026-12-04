import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useEffect, useState } from "react"
import { fn } from "storybook/test"
import { LoginForm, type LoginValues } from "./login-form"

const issuedAt = 1_764_000_000_000

const filled: LoginValues = {
  name: "Greenleaf Market",
  username: "greenleaf.k7q2@alias.example",
  password: "correct-horse-example",
  url: "https://shop.example.com",
  totpSecret: "JBSWY3DPEHPK3PXP",
}

const meta = {
  title: "Components/Auth/LoginForm",
  component: LoginForm,
  args: { defaultValues: filled, onValuesChange: fn(), onSubmit: fn(), onCancel: fn(), onCopyCode: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof LoginForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { code: "482113", now: issuedAt + 9000, issuedAt } }

export const New: Story = { args: { defaultValues: undefined } }

export const NoCodeYet: Story = { args: { defaultValues: { ...filled, totpSecret: "" } } }

export const CodeExpiring: Story = { args: { code: "907215", now: issuedAt + 27_000, issuedAt } }

export const BadSecret: Story = {
  args: { errors: { totpSecret: "This is not a valid secret or otpauth link" }, code: undefined },
}

export const Revealed: Story = { args: { defaultRevealed: true } }

export const Saving: Story = { args: { pending: true, code: "482113", now: issuedAt, issuedAt } }

export const Disabled: Story = { args: { disabled: true } }

function LiveDemo() {
  const [now, setNow] = useState(issuedAt)
  useEffect(() => {
    const timer = setInterval(
      () => setNow((value) => (value + 1000 >= issuedAt + 30_000 ? issuedAt : value + 1000)),
      1000,
    )
    return () => clearInterval(timer)
  }, [])
  return (
    <LoginForm defaultValues={filled} code="482113" now={now} issuedAt={issuedAt} onSubmit={fn()} onCopyCode={fn()} />
  )
}

export const LivePreview: Story = { render: () => <LiveDemo /> }

export const LongText: Story = {
  args: {
    defaultValues: { ...filled, name: text.long, username: text.unbroken, url: `https://${text.unbroken}.example.com` },
    errors: { url: text.long },
  },
  render: (args) => (
    <Narrow width={240}>
      <LoginForm {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LoginForm {...args} labels={{ name: "الاسم", username: "اسم المستخدم", password: "كلمة المرور", save: "حفظ" }} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <LoginForm {...args} code="482113" now={issuedAt + 5000} issuedAt={issuedAt} />
    </LookGrid>
  ),
}
