import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { ServerFacts } from "./server-facts"

const facts = [
  { label: "Version", value: "2026.12.1" },
  { label: "Address", value: "https://popcan.example.com", mono: true },
  { label: "Uptime", value: "21 days" },
  { label: "Devices", value: "3 of 4 slots" },
  { label: "Disk", value: "399 GB of 512 GB", hint: "Cleanup starts at 85%" },
  { label: "Agent", value: "" },
]

const online = (
  <Tag tone="ok" size="sm">
    Online
  </Tag>
)

const meta = {
  title: "Components/Settings/ServerFacts",
  component: ServerFacts,
  args: { facts, name: "Home lab", status: online },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof ServerFacts>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoHeader: Story = { args: { name: undefined, status: undefined } }

export const Loading: Story = { args: { loading: true } }

export const LoadFailed: Story = { args: { error: "The server did not answer.", onRetry: fn() } }

export const Empty: Story = { args: { facts: [] } }

export const ManyFacts: Story = {
  args: { facts: many(40, (index) => ({ label: `Fact ${index + 1}`, value: `${index * 7} units` })) },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <ServerFacts
        {...args}
        name={text.unbroken}
        facts={[
          { label: text.long, value: text.long },
          { label: "Id", value: text.unbroken, mono: true },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ServerFacts
        {...args}
        name="مختبر المنزل"
        facts={[
          { label: "الإصدار", value: "2026.12.1" },
          { label: "مدة التشغيل", value: "21 يومًا" },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ServerFacts {...args} facts={facts.slice(0, 4)} />
    </LookGrid>
  ),
}
