import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ActorTag } from "./actor-tag"
import { vaultKinds, type VaultKind } from "./vault"
import { VaultRow } from "./vault-row"

const agentTag = <ActorTag actor="agent" size="sm" />

const meta = {
  title: "Components/Vault/VaultRow",
  component: VaultRow,
  args: {
    kind: "password",
    name: "Greenleaf login",
    detail: "greenleaf-login",
    by: "agent",
    onClick: fn(),
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof VaultRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = { args: { selected: true } }

export const WithRisk: Story = {
  args: { risk: { label: "Reused", tone: "danger" } },
}

export const Disabled: Story = { args: { disabled: true } }

export const WithActorTag: Story = { args: { by: undefined, actor: agentTag } }

export const NoDetail: Story = {
  args: { kind: "variable", name: "Max grocery budget", detail: undefined, by: undefined },
}

const samples: Record<VaultKind, { name: string; detail: string }> = {
  password: { name: "Greenleaf login", detail: "shop.example.com" },
  otp: { name: "Parcelo 2FA", detail: "track.example.net" },
  passkey: { name: "Example Corp SSO", detail: "sso.example.org" },
  key: { name: "Weather API key", detail: "api.example.com" },
  variable: { name: "Home address", detail: "home-address" },
  card: { name: "Everyday debit", detail: "•••• 4242" },
  persona: { name: "Alex at home", detail: "persona-home" },
  note: { name: "Wi-Fi at the cabin", detail: "cabin-wifi-note" },
}

export const AllKinds: Story = {
  render: (args) => (
    <div className="grid gap-px">
      {vaultKinds.map((kind) => (
        <VaultRow key={kind} {...args} kind={kind} name={samples[kind].name} detail={samples[kind].detail} />
      ))}
    </div>
  ),
}

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={220}>
      <VaultRow {...args} name={text.long} detail={text.unbroken} risk={{ label: "Weak password" }} />
      <VaultRow {...args} name={text.unbroken} detail={text.long} />
    </Narrow>
  ),
}

export const Many: Story = {
  render: (args) => (
    <div className="grid max-h-96 gap-px overflow-auto">
      {many(40, (index) => (
        <VaultRow
          key={index}
          {...args}
          kind={vaultKinds[index % vaultKinds.length] ?? "password"}
          name={`Entry ${index + 1}`}
          detail={`entry-${index + 1}`}
          by={index % 2 ? "you" : "skill"}
        />
      ))}
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <VaultRow {...args} name="تسجيل الدخول للمتجر" detail="shop.example.com" risk={{ label: "مكرر" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <VaultRow {...args} selected />
      <VaultRow {...args} kind="otp" name="Parcelo 2FA" detail="courier-fan" risk={{ label: "Reused" }} />
    </LookGrid>
  ),
}
