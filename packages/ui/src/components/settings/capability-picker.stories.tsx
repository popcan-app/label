import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CapabilityPicker } from "./capability-picker"
import type { CapabilityDef } from "./settings"

const capabilities: CapabilityDef[] = [
  {
    id: "screen",
    label: "See screens",
    group: "devices",
    description: "Screenshots, the element tree, installed apps",
  },
  { id: "input", label: "Act", group: "devices", description: "Tap, type, swipe and open apps", risky: true },
  { id: "web", label: "Web pages", group: "devices", description: "Read and act in debuggable pages" },
  { id: "web.eval", label: "Run page JavaScript", group: "devices", risky: true },
  { id: "skills.read", label: "Read skills", group: "skills" },
  { id: "skills.run", label: "Run skills", group: "skills", description: "Start saved skills on a device" },
  { id: "vault.read", label: "Read vault entries", group: "vault", risky: true },
  { id: "notify", label: "Notify", group: "other", description: "Send messages to your Inbox" },
]

const groups = [
  { id: "devices", label: "Devices" },
  { id: "skills", label: "Skills" },
  { id: "vault", label: "Vault" },
  { id: "other", label: "Other" },
]

const meta = {
  title: "Components/Settings/CapabilityPicker",
  component: CapabilityPicker,
  args: {
    label: "Capabilities",
    description: "The client can do only what you tick.",
    capabilities,
    groups,
    defaultValue: ["screen", "skills.run"],
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof CapabilityPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const RiskyChosen: Story = { args: { defaultValue: ["screen", "input", "vault.read"] } }

export const NothingChosen: Story = { args: { defaultValue: [] } }

export const Invalid: Story = { args: { defaultValue: [], error: "Choose at least one capability." } }

export const Disabled: Story = { args: { disabled: true } }

export const Empty: Story = { args: { capabilities: [] } }

export const ManyItems: Story = {
  args: {
    capabilities: many(60, (index) => ({
      id: `cap${index}`,
      label: `Capability ${index + 1}`,
      group: `g${index % 5}`,
      risky: index % 7 === 0,
    })),
    groups: undefined,
  },
}

function Controlled() {
  const [value, setValue] = useState<readonly string[]>(["screen"])
  return (
    <CapabilityPicker
      label="Capabilities"
      capabilities={capabilities}
      groups={groups}
      value={value}
      onValueChange={setValue}
    />
  )
}

export const Interactive: Story = { render: () => <Controlled /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <CapabilityPicker
        {...args}
        label={text.long}
        capabilities={[
          { id: "a", label: text.long, description: text.long, group: text.long, risky: true },
          { id: "b", label: text.unbroken, group: text.long },
        ]}
        groups={undefined}
        defaultValue={["a"]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CapabilityPicker
        {...args}
        label="الصلاحيات"
        riskyLabel="خطر"
        capabilities={[
          { id: "screen", label: "رؤية الشاشات", group: "الأجهزة" },
          { id: "input", label: "التحكم", group: "الأجهزة", risky: true },
        ]}
        groups={undefined}
        defaultValue={["input"]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CapabilityPicker {...args} capabilities={capabilities.slice(0, 4)} defaultValue={["input"]} />
    </LookGrid>
  ),
}
