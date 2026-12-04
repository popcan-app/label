import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Dialog, DialogContent } from "../dialog"
import { ConfirmItsYou } from "./confirm-its-you"

const meta = {
  title: "Components/Auth/ConfirmItsYou",
  component: ConfirmItsYou,
  args: {
    action: "Reveal the password for Greenleaf Market",
    onPasskey: fn(),
    onPasswordSubmit: fn(),
    onCancel: fn(),
    onMethodChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof ConfirmItsYou>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Password: Story = { args: { defaultMethod: "password" } }

export const PasswordOnly: Story = { args: { onPasskey: undefined } }

export const PasskeyOnly: Story = { args: { onPasswordSubmit: undefined } }

export const Pending: Story = { args: { pending: true } }

export const WithError: Story = { args: { method: "password", error: "That password is not right." } }

export const InDialog: Story = {
  parameters: { docs: { story: { inline: false, height: "360px" } } },
  render: (args) => (
    <Dialog open>
      <DialogContent title="Confirm it's you" size="sm">
        <ConfirmItsYou {...args} className="pb-3" />
      </DialogContent>
    </Dialog>
  ),
}

export const LongText: Story = {
  args: { action: `${text.long} ${text.unbroken}`, error: text.long, method: "password" },
  render: (args) => (
    <Narrow width={220}>
      <ConfirmItsYou {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ConfirmItsYou {...args} action="إظهار كلمة المرور" passkeyLabel="استخدم مفتاح مرور" cancelLabel="إلغاء" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <ConfirmItsYou {...args} />
    </LookGrid>
  ),
}
