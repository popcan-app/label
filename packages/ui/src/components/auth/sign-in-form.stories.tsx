import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { SignInForm } from "./sign-in-form"

const meta = {
  title: "Components/Auth/SignInForm",
  component: SignInForm,
  args: { onPasskey: fn(), onPasswordSubmit: fn(), onMethodChange: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof SignInForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Password: Story = { args: { defaultMethod: "password" } }

export const PasswordWithUsername: Story = {
  args: { defaultMethod: "password", showUsername: true, defaultUsername: "owner" },
}

export const PasskeyPending: Story = { args: { pending: "passkey" } }

export const PasswordPending: Story = { args: { method: "password", pending: "password" } }

export const PasswordError: Story = { args: { method: "password", error: "That password is not right. Try again." } }

export const PasskeyError: Story = { args: { error: "The passkey prompt was closed before it finished." } }

export const PasskeyUnavailable: Story = {
  args: { passkeyUnavailable: "This browser cannot use passkeys. Sign in with your password." },
}

export const PasskeyOnly: Story = { args: { onPasswordSubmit: undefined } }

export const LongText: Story = {
  args: { error: `${text.long} ${text.unbroken}`, passkeyLabel: text.long },
  render: (args) => (
    <Narrow width={220}>
      <SignInForm {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SignInForm {...args} passkeyLabel="الدخول بمفتاح مرور" usePasswordLabel="استخدم كلمة المرور" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <SignInForm {...args} error="That password is not right." />
    </LookGrid>
  ),
}
