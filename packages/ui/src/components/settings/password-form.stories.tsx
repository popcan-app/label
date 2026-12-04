import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { PasswordForm } from "./password-form"

const meta = {
  title: "Components/Settings/PasswordForm",
  component: PasswordForm,
  args: { onSubmit: fn(), onCancel: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof PasswordForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FirstPassword: Story = { args: { requireCurrent: false, text: { submit: "Set password" } } }

export const ShortMinimum: Story = { args: { minLength: 8 } }

export const WrongCurrent: Story = { args: { errors: { current: "That is not your current password." } } }

export const ServerError: Story = { args: { errors: { form: "Too many attempts. Try again in 10 minutes." } } }

export const Pending: Story = { args: { pending: true } }

export const Changed: Story = { args: { success: "Password changed. Other sessions were signed out." } }

export const NoCancel: Story = { args: { onCancel: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <PasswordForm {...args} errors={{ current: text.unbroken, form: text.long }} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PasswordForm {...args} text={{ current: "كلمة المرور الحالية", next: "كلمة مرور جديدة", submit: "تغيير" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PasswordForm {...args} />
    </LookGrid>
  ),
}
