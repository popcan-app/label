import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { FileText, QrCode } from "lucide-react"
import { fn } from "storybook/test"
import { VpnImportOptions } from "./vpn-import-options"

const meta = {
  title: "Components/Network/VpnImportOptions",
  component: VpnImportOptions,
  args: {
    title: "Add a connection",
    options: [
      { id: "conf", title: "WireGuard config", description: "Import a .conf file", icon: <FileText /> },
      { id: "qr", title: "Scan a QR code", description: "From the provider's page", icon: <QrCode /> },
    ],
    onImport: fn(),
  },
} satisfies Meta<typeof VpnImportOptions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
  args: { options: [{ id: "conf", title: "WireGuard config", description: "Server is offline", disabled: true }] },
}

export const Empty: Story = { args: { options: [] } }

export const ManyItems: Story = {
  args: { options: many(12, (index) => ({ id: String(index), title: `Option ${index + 1}` })) },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <VpnImportOptions {...args} options={[{ id: "l", title: text.unbroken, description: text.long }]} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <VpnImportOptions {...args} title="إضافة اتصال" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <VpnImportOptions {...args} />
    </LookGrid>
  ),
}
