import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CopyField } from "./copy-field"

const meta = {
  title: "Components/DataDisplay/CopyField",
  component: CopyField,
  args: { label: "Device id", value: "device-7f3a9c2e", onCopy: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof CopyField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Copied: Story = {
  args: { copied: true },
}

export const Masked: Story = {
  args: { label: "Pairing code", value: "PAIR-EXAMPLE-0000-1234", masked: true, visibleChars: 4 },
}

function MaskedDemo() {
  const [copied, setCopied] = useState(false)
  return (
    <CopyField
      label="Test key"
      value="test-key-not-real-0000"
      masked
      onCopy={() => setCopied(true)}
      copied={copied}
      onRevealedChange={fn()}
    />
  )
}

export const MaskedFlow: Story = {
  render: () => <MaskedDemo />,
}

export const States: Story = {
  render: (args) => (
    <Stack>
      <CopyField {...args} disabled />
      <CopyField {...args} mono={false} value="https://popcan.example/share/abc" />
      <CopyField {...args} onCopy={undefined} />
    </Stack>
  ),
}

export const Wrapped: Story = {
  render: (args) => (
    <Stack>
      <CopyField
        {...args}
        wrap
        label="Command"
        value="curl -fsSL https://lab.example.net/install | sh -s -- --name home"
      />
      <CopyField {...args} wrap mono={false} label="Address" value="https://lab.example.net" />
      <CopyField {...args} wrap masked label="Key" value="test-key-not-real-0000" />
    </Stack>
  ),
}

export const LongValue: Story = {
  render: (args) => (
    <Narrow>
      <CopyField {...args} value={text.unbroken} />
    </Narrow>
  ),
}

export const Empty: Story = {
  args: { value: "" },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CopyField {...args} label="المعرف" copyLabel="نسخ" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Stack>
        <CopyField {...args} />
        <CopyField {...args} masked />
      </Stack>
    </LookGrid>
  ),
}
