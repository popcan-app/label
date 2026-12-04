import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ToolCall } from "./tool-call"

const meta = {
  title: "Components/Agent/ToolCall",
  component: ToolCall,
  args: {
    name: "ui.findAll",
    status: "ok",
    summary: "4 matches",
    duration: "0.4 s",
    args: { text: "Milk", within: "Offers" },
    result: { matches: 4, first: { id: "offer_12", label: "1 L milk" } },
    onOpenChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof ToolCall>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const Running: Story = { args: { status: "running", summary: "Waiting for the screen", result: undefined } }

export const Waiting: Story = { args: { status: "waiting", summary: "Needs your approval in Inbox" } }

export const Failed: Story = {
  args: {
    status: "error",
    summary: "No such element",
    defaultOpen: true,
    result: undefined,
    error: "Element not found",
  },
}

export const NoArguments: Story = { args: { args: undefined, result: "Launched in 1.2 s", defaultOpen: true } }

export const HugeResult: Story = {
  args: {
    defaultOpen: true,
    result: { items: many(500, (index) => ({ id: index, label: `Item ${index}`, note: text.long })) },
    limits: { maxItems: 20 },
  },
}

export const HostileOutput: Story = {
  args: {
    defaultOpen: true,
    summary: "<img src=x onerror=alert(1)>",
    args: { html: "<script>alert(1)</script>", bidi: "\u202eevil.exe" },
    result: "<b>not bold</b>",
  },
}

export const LongText: Story = {
  args: { name: text.unbroken, summary: text.long, defaultOpen: true, args: { id: text.unbroken } },
  render: (args) => (
    <Narrow width={240}>
      <ToolCall {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { summary: "أربع نتائج", defaultOpen: true },
  render: (args) => (
    <div dir="rtl">
      <ToolCall {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ToolCall {...args} />
    </LookGrid>
  ),
}
