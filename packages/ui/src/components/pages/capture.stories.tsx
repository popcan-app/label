import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Capture, captureModes } from "./capture"

const meta = {
  title: "Components/PageBlocks/Capture",
  component: Capture,
  args: { mode: "document", onPicture: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof Capture>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Modes: Story = {
  render: (args) => (
    <div className="grid gap-4">
      {captureModes.map((mode) => (
        <Capture key={mode} {...args} mode={mode} />
      ))}
    </div>
  ),
}

export const Sending: Story = { args: { status: "sending" } }

export const Done: Story = { args: { mode: "qr", status: "done", result: "Code: 4006381333931" } }

export const Failed: Story = { args: { status: "error", error: "The server could not read the picture." } }

export const Disabled: Story = { args: { disabled: true } }

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow>
      <Capture {...args} mode="qr" status="done" title={text.long} description={text.long} result={text.unbroken} />
    </Narrow>
  ),
}

export const BothThemes: Story = {
  render: (args) => (
    <LookGrid>
      <Capture {...args} mode="photo" status="done" result="Saved as receipt-12" />
    </LookGrid>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Capture {...args} title="امسح مستندًا" description="ضع الصفحة بشكل مستوٍ." />
    </div>
  ),
}
