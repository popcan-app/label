import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AuthSteps, RecoverSteps, SetupSteps } from "./auth-steps"

const setup = [
  { id: "name", label: "Name the server", description: "Shown in the sidebar and in notifications" },
  { id: "passkey", label: "Add a passkey" },
  { id: "phrase", label: "Save the recovery phrase" },
  { id: "device", label: "Create the first device" },
]

const recover = [
  { id: "phrase", label: "Enter the recovery phrase" },
  { id: "passkey", label: "Add a new passkey" },
  { id: "revoke", label: "Sign out lost devices" },
]

const meta = {
  title: "Components/Auth/AuthSteps",
  component: AuthSteps,
  args: { steps: setup, current: 1 },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof AuthSteps>

export default meta
type Story = StoryObj<typeof meta>

export const Setup: Story = { render: (args) => <SetupSteps {...args} /> }

export const Recover: Story = { render: (args) => <RecoverSteps {...args} steps={recover} current={2} /> }

export const FirstStep: Story = { args: { current: 0 } }

export const AllDone: Story = { args: { current: setup.length } }

export const Horizontal: Story = {
  args: { orientation: "horizontal" },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
}

export const Empty: Story = { args: { steps: [] } }

export const ManyAndLong: Story = {
  args: {
    current: 2,
    steps: [
      { id: "long", label: text.long, description: text.unbroken },
      ...many(10, (index) => ({ id: `s${index}`, label: `Step ${index + 2}` })),
    ],
  },
  render: (args) => (
    <Narrow width={220}>
      <AuthSteps {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AuthSteps
        {...args}
        completeLabel="تم"
        steps={[
          { id: "a", label: "سمّ الخادم" },
          { id: "b", label: "أضف مفتاح مرور" },
          { id: "c", label: "احفظ عبارة الاسترداد" },
        ]}
      />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <AuthSteps {...args} />
    </LookGrid>
  ),
}
