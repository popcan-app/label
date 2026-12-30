import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, ChevronDown, Smartphone } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ChatComposer, type ChatComposerProps } from "./chat-composer"
import { ComposerPicker } from "./composer-picker"

const botIcon = <Bot aria-hidden />
const agents = [
  { value: "built-in", label: "Built-in agent" },
  { value: "coding", label: "Coding assistant" },
]

const noIdeas: readonly string[] = []

function BorderlessDemo({ ideas = noIdeas, ...props }: ChatComposerProps & { ideas?: readonly string[] }) {
  const input = useRef<HTMLTextAreaElement>(null)
  const [value, setValue] = useState(props.defaultValue ?? "")
  const [agent, setAgent] = useState("built-in")
  const picker = useMemo(
    () => <ComposerPicker icon={botIcon} options={agents} value={agent} onValueChange={setAgent} />,
    [agent],
  )
  return (
    <div className="grid min-w-0 gap-2">
      <ChatComposer
        {...props}
        variant="borderless"
        inputRef={input}
        value={value}
        onValueChange={setValue}
        context={picker}
      />
      <div className="flex min-w-0 flex-wrap gap-1.5">
        {ideas.map((idea) => (
          <Button
            key={idea}
            variant="quiet"
            onClick={() => {
              setValue(idea)
              input.current?.focus()
            }}
          >
            {idea}
          </Button>
        ))}
      </div>
    </div>
  )
}

const deviceChip = (
  <Button size="sm" variant="ghost">
    <Smartphone aria-hidden />
    <span className="truncate">Phone 6.1″</span>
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

export const RunningWithNextMessage: Story = {
  args: { running: true, sendWhileRunning: true, defaultValue: "And milk, if there is any" },
}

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

const longTask = `${text.long}. ${text.long}. ${text.long}`

const home = {
  label: "New task",
  placeholder: "Ask an agent to do something on your phone",
  sendLabel: "Start",
  context: undefined,
  meta: undefined,
}

export const Borderless: Story = { args: home, render: (args) => <BorderlessDemo {...args} /> }

export const BorderlessFilledFromOutside: Story = {
  args: home,
  render: (args) => <BorderlessDemo {...args} ideas={["Order the weekly basket", "Where are my parcels", longTask]} />,
}

export const BorderlessLongText: Story = {
  args: { ...home, defaultValue: `${longTask}\n${text.unbroken}`, busyReason: text.long },
  render: (args) => (
    <Narrow width={260}>
      <BorderlessDemo {...args} />
    </Narrow>
  ),
}

export const BorderlessRunning: Story = {
  args: { ...home, running: true },
  render: (args) => <BorderlessDemo {...args} />,
}

export const BorderlessRightToLeft: Story = {
  args: { ...home, placeholder: "اطلب من الوكيل", sendLabel: "ابدأ" },
  render: (args) => (
    <div dir="rtl">
      <BorderlessDemo {...args} />
    </div>
  ),
}

export const BorderlessLooks: Story = {
  args: { ...home, defaultValue: "Where are my parcels" },
  render: (args) => (
    <LookGrid>
      <BorderlessDemo {...args} />
    </LookGrid>
  ),
}

export const AllLooks: Story = {
  args: { defaultValue: "Activate the promo" },
  render: (args) => (
    <LookGrid>
      <ChatComposer {...args} />
    </LookGrid>
  ),
}

export const Line: Story = {
  args: { variant: "line", placeholder: "Message the agent", onAttach: fn() },
  render: (args) => (
    <div className="grid gap-4">
      <ChatComposer {...args} />
      <ChatComposer {...args} defaultValue="Tell me when it is done" />
      <ChatComposer {...args} busyReason="The phone is off" />
      <ChatComposer {...args} running onStop={fn()} />
    </div>
  ),
}

export const LineLooks: Story = {
  args: { variant: "line", defaultValue: "Where are my parcels" },
  render: (args) => (
    <LookGrid>
      <ChatComposer {...args} />
    </LookGrid>
  ),
}
