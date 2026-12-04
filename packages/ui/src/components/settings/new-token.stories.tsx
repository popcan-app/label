import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { NewToken, type CreatedToken } from "./new-token"
import type { CapabilityDef, NewTokenValues } from "./settings"

const capabilities: CapabilityDef[] = [
  { id: "screen", label: "See screens", group: "devices", description: "Screenshots and the element tree" },
  { id: "input", label: "Act", group: "devices", description: "Tap, type and swipe", risky: true },
  { id: "widgets.read", label: "Read widgets", group: "studio" },
  { id: "skills.run", label: "Run skills", group: "studio" },
  { id: "vault.read", label: "Read vault entries", group: "vault", risky: true },
]

const groups = [
  { id: "devices", label: "Devices" },
  { id: "studio", label: "Studio" },
  { id: "vault", label: "Vault" },
]

const devices = [
  { id: "d1", name: "Work phone" },
  { id: "d2", name: "Tablet 11″" },
]

const expiryOptions = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "never", label: "Never" },
]

const created: CreatedToken = { name: "home-automation", secret: "pk_example_4f2a91c07d3b5e68a1f0c2d9" }

const meta = {
  title: "Components/Settings/NewToken",
  component: NewToken,
  args: { capabilities, groups, devices, expiryOptions, onSubmit: fn(), onCancel: fn(), onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof NewToken>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
  args: {
    defaultValue: {
      name: "home-automation",
      capabilities: ["screen", "input"],
      scope: { mode: "some", ids: ["d1"] },
      expiry: "30",
    },
  },
}

export const Invalid: Story = {
  args: {
    defaultValue: { name: "", capabilities: [], scope: { mode: "some", ids: [] }, expiry: "30" },
    errors: {
      name: "Give the token a name.",
      capabilities: "Choose at least one capability.",
      scope: "Choose at least one device.",
      form: "The server refused the token. Try again.",
    },
  },
}

export const Pending: Story = { args: { pending: true } }

export const Created: Story = { args: { created, onCopySecret: fn(), onDone: fn() } }

export const CreatedCopied: Story = { args: { created, onCopySecret: fn(), secretCopied: true, onDone: fn() } }

export const NoDevices: Story = { args: { devices: [], capabilities: [] } }

function Flow() {
  const [token, setToken] = useState<CreatedToken | null>(null)
  const [copied, setCopied] = useState(false)
  const submit = (values: NewTokenValues) => setToken({ name: values.name, secret: created.secret })
  return (
    <NewToken
      capabilities={capabilities}
      groups={groups}
      devices={devices}
      expiryOptions={expiryOptions}
      onSubmit={submit}
      created={token}
      onCopySecret={() => setCopied(true)}
      secretCopied={copied}
      onDone={() => {
        setToken(null)
        setCopied(false)
      }}
    />
  )
}

export const Interactive: Story = { render: () => <Flow /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <NewToken
        {...args}
        defaultValue={{ name: text.unbroken, capabilities: ["input"], scope: { mode: "all" }, expiry: "30" }}
        errors={{ form: text.long }}
      />
    </Narrow>
  ),
}

export const LongSecret: Story = {
  render: (args) => (
    <Narrow width={260}>
      <NewToken {...args} created={{ name: text.long, secret: text.unbroken }} onCopySecret={fn()} onDone={fn()} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NewToken
        {...args}
        defaultValue={{ name: "أتمتة المنزل", capabilities: ["screen"], scope: { mode: "all" }, expiry: "30" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NewToken {...args} created={created} onCopySecret={fn()} onDone={fn()} />
    </LookGrid>
  ),
}
