import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { OAuthConsent } from "./oauth-consent"

const capabilities = [
  { id: "devices", label: "See and use your devices", description: "Open apps, tap and type on Pixel-ish 6.1″" },
  { id: "skills", label: "Run skills" },
  { id: "vault", label: "Read Stash entries bound to it", risky: true, description: "Passwords and one-time codes" },
  { id: "pay", label: "Ask to make payments", risky: true },
]

const meta = {
  title: "Components/Auth/OAuthConsent",
  component: OAuthConsent,
  args: {
    clientName: "Desktop assistant",
    clientDetail: "app.example.com",
    capabilities,
    onAllow: fn(),
    onDeny: fn(),
    note: "Access expires in 30 days. You can revoke it in Settings at any time.",
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof OAuthConsent>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NothingRisky: Story = { args: { capabilities: capabilities.filter((c) => !c.risky) } }

export const Allowing: Story = { args: { pending: "allow" } }

export const Denying: Story = { args: { pending: "deny" } }

export const WithError: Story = { args: { error: "The request expired. Start again from the client." } }

export const NoCapabilities: Story = { args: { capabilities: [] } }

export const ManyCapabilities: Story = {
  args: {
    maxItems: 8,
    capabilities: many(24, (index) => ({ id: `c${index}`, label: `Capability ${index + 1}`, risky: index % 5 === 0 })),
  },
}

export const HostileClientName: Story = {
  args: { clientName: "\u202Etnatsissa\u202C <b>Popcan</b> official", clientDetail: text.unbroken },
}

export const LongText: Story = {
  args: {
    clientName: text.unbroken,
    capabilities: [{ id: "long", label: text.long, description: text.unbroken, risky: true }],
  },
  render: (args) => (
    <Narrow width={240}>
      <OAuthConsent {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <OAuthConsent {...args} clientName="مساعد سطح المكتب" allowLabel="سماح" denyLabel="رفض" riskyLabel="خطر" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <OAuthConsent {...args} />
    </LookGrid>
  ),
}
