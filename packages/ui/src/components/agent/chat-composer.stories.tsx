import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronDown, Smartphone } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ChatComposer } from "./chat-composer"

const deviceChip = (
  <Button size="sm" variant="ghost">
    <Smartphone aria-hidden />
    <span className="truncate">Pixel-ish 6.1″</span>
    <ChevronDown aria-hidden />
  </Button>
)

const meta = {
  title: "Components/Agent/ChatComposer",
  component: ChatComposer,
  args: {
    placeholder: "Ask the agent to do something on a device",
    context: deviceChip,
    meta: "$0.08 so far",
    onSend: fn(),
    onStop: fn(),
    onAttach: fn(),
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ChatComposer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithText: Story = { args: { defaultValue: "Activate the dairy promo too" } }

export const Running: Story = { args: { running: true, defaultValue: "" } }

export const Stopping: Story = { args: { running: true, stopping: true } }

export const Busy: Story = {
  args: { defaultValue: "Open the shop app", busyReason: "The device is asleep. Wake it to send." },
}

export const Disabled: Story = { args: { disabled: true, busyReason: "Turn the agent on to chat." } }

export const Minimal: Story = { args: { context: undefined, meta: undefined, onAttach: undefined } }

export const LongText: Story = {
  args: { defaultValue: `${text.long}\n${text.unbroken}`, meta: text.long, busyReason: text.unbroken },
  render: (args) => (
    <Narrow width={260}>
      <ChatComposer {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { placeholder: "اطلب من الوكيل", sendLabel: "إرسال", defaultValue: "ابحث عن الحليب" },
  render: (args) => (
    <div dir="rtl">
      <ChatComposer {...args} />
    </div>
  ),
}

function ControlledDemo() {
  const [value, setValue] = useState("")
  const [sent, setSent] = useState<{ id: number; text: string }[]>([])
  return (
    <div className="grid gap-3">
      <ul className="grid gap-1 text-sm">
        {sent.map((line) => (
          <li key={line.id} dir="auto" className="whitespace-pre-wrap">
            {line.text}
          </li>
        ))}
      </ul>
      <ChatComposer
        value={value}
        onValueChange={setValue}
        onSend={(line) => setSent((list) => [...list, { id: (list.at(-1)?.id ?? 0) + 1, text: line }].slice(-10))}
      />
    </div>
  )
}

export const Controlled: Story = { render: () => <ControlledDemo /> }

export const AllLooks: Story = {
  args: { defaultValue: "Activate the promo" },
  render: (args) => (
    <LookGrid>
      <ChatComposer {...args} />
    </LookGrid>
  ),
}
