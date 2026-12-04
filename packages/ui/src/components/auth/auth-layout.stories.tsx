import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { AuthLayout } from "./auth-layout"
import { SignInForm } from "./sign-in-form"

const brand = <span>popcan</span>
const footer = (
  <>
    <a href="#recover" className="underline-offset-2 hover:underline">
      Lost every passkey?
    </a>
    <a href="#help" className="underline-offset-2 hover:underline">
      Help
    </a>
  </>
)
const form = <SignInForm onPasskey={fn()} onPasswordSubmit={fn()} />

const meta = {
  title: "Components/Auth/AuthLayout",
  component: AuthLayout,
  args: {
    brand,
    title: "Sign in to Home lab",
    description: "Use the passkey you added at setup.",
    footer,
    children: form,
  },
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "560px" } } },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Wide: Story = { args: { width: "md" } }

export const NoFooter: Story = { args: { footer: undefined, description: undefined } }

export const LongText: Story = {
  args: { title: text.long, description: text.unbroken },
  render: (args) => (
    <Narrow width={300}>
      <AuthLayout {...args} className="min-h-0" />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AuthLayout {...args} title="تسجيل الدخول" description="استخدم مفتاح المرور" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <AuthLayout {...args} className="min-h-0 py-4" />
    </LookGrid>
  ),
}
