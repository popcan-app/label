import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { AiProviderForm, type AiProviderTest, type AiProviderValues } from "./ai-provider-form"

const providers = [
  { value: "anthropic", label: "Anthropic" },
  { value: "openai-compatible", label: "OpenAI-compatible", description: "Any server that speaks that API" },
  { value: "local", label: "Local model", description: "Runs on this server" },
]

const models = [
  { value: "opus", label: "Claude Opus 5.5", description: "Chats, hard tasks" },
  { value: "sonnet", label: "Claude Sonnet 5.5", description: "Scheduled AI tasks" },
  { value: "haiku", label: "Claude Haiku 5.5", description: "Inbox sorting" },
]

const filled: AiProviderValues = {
  provider: "anthropic",
  keyRef: "env:ANTHROPIC_API_KEY",
  model: "sonnet",
  isDefault: true,
  dailyBudget: "2",
  monthlyBudget: "25",
}

const meta = {
  title: "Components/Settings/AiProviderForm",
  component: AiProviderForm,
  args: { providers, models, onSubmit: fn(), onCancel: fn(), onTest: fn(), onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof AiProviderForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = { args: { defaultValue: filled } }

export const FileReference: Story = { args: { defaultValue: { ...filled, keyRef: "file:/run/secrets/anthropic" } } }

export const PastedKey: Story = { args: { defaultValue: { ...filled, keyRef: "sk-example-0123456789" } } }

export const BadBudget: Story = { args: { defaultValue: { ...filled, dailyBudget: "2,50", monthlyBudget: "-5" } } }

export const Testing: Story = { args: { defaultValue: filled, test: { status: "testing" } } }

export const TestPassed: Story = {
  args: { defaultValue: filled, test: { status: "ok", message: "Claude Sonnet 5.5 answered in 820 ms." } },
}

export const TestFailed: Story = {
  args: { defaultValue: filled, test: { status: "error", message: "The variable is not set on the server." } },
}

export const FreeModelName: Story = { args: { models: [], defaultValue: { ...filled, provider: "local", model: "" } } }

export const Pending: Story = { args: { defaultValue: filled, pending: true } }

export const ServerError: Story = {
  args: { defaultValue: filled, errors: { form: "The server could not save the provider." } },
}

const passed: AiProviderTest = { status: "ok" }

function TestFlow() {
  const [test, setTest] = useState<AiProviderTest>({ status: "idle" })
  return (
    <AiProviderForm
      providers={providers}
      models={models}
      defaultValue={filled}
      onSubmit={fn()}
      test={test}
      onTest={() => setTest(test.status === "testing" ? passed : { status: "testing" })}
    />
  )
}

export const Interactive: Story = { render: () => <TestFlow /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <AiProviderForm
        {...args}
        defaultValue={{ ...filled, keyRef: `file:/run/secrets/${text.unbroken}`, model: "" }}
        models={[]}
        test={{ status: "error", message: text.long }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AiProviderForm {...args} defaultValue={filled} text={{ provider: "المزوّد", model: "النموذج" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AiProviderForm {...args} defaultValue={filled} test={passed} />
    </LookGrid>
  ),
}
