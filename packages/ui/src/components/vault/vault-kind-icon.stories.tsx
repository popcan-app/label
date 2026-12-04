import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { vaultKinds } from "./vault"
import { VaultKindIcon } from "./vault-kind-icon"

const meta = {
  title: "Components/Vault/VaultKindIcon",
  component: VaultKindIcon,
  args: { kind: "password" },
} satisfies Meta<typeof VaultKindIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllKinds: Story = {
  render: () => (
    <Row>
      {vaultKinds.map((kind) => (
        <VaultKindIcon key={kind} kind={kind} />
      ))}
    </Row>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <VaultKindIcon {...args} size="sm" />
      <VaultKindIcon {...args} size="md" />
      <VaultKindIcon {...args} size="lg" />
    </Row>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        {vaultKinds.map((kind) => (
          <VaultKindIcon key={kind} kind={kind} />
        ))}
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {vaultKinds.map((kind) => (
          <VaultKindIcon key={kind} kind={kind} />
        ))}
      </Row>
    </LookGrid>
  ),
}
