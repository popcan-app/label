import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Info, KeyRound, Package, ShieldCheck, TriangleAlert } from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Callout, type CalloutTone } from "./callout"
import { CopyButton } from "./data-display/copy-button"

const warnIcon = <TriangleAlert />
const longButton = <Button size="sm">{text.long}</Button>

const meta = {
  title: "Components/Callout",
  component: Callout,
  args: {
    tone: "warn",
    icon: warnIcon,
    title: "This is not a secure store",
    children: "Values are kept in plain form so agents and skills can use them.",
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof Callout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const tones: [CalloutTone, ReactNode, string][] = [
  ["info", <Info key="i" />, "Backups run at 03:00"],
  ["warn", <TriangleAlert key="w" />, "Stopped at step 3"],
  ["danger", <TriangleAlert key="d" />, "Looks like phishing"],
  ["success", <ShieldCheck key="s" />, "Every device is backed up"],
  ["agent", <Bot key="a" />, "The agent is waiting for you"],
  ["neutral", <Info key="n" />, "Not used for 41 days"],
]

export const Tones: Story = {
  render: () => (
    <Stack>
      {tones.map(([tone, icon, title]) => (
        <Callout key={tone} tone={tone} icon={icon} title={title} className="w-full">
          A sentence that explains what happened and what to do next.
        </Callout>
      ))}
    </Stack>
  ),
}

export const WithActions: Story = {
  args: {
    tone: "danger",
    title: "This alias was made for Test Shop",
    children: "Mail from 3 other senders reached it, so the address probably leaked.",
    actions: (
      <>
        <Button size="sm" variant="danger" onClick={fn()}>
          Turn off alias
        </Button>
        <Button size="sm" onClick={fn()}>
          Make a new one
        </Button>
      </>
    ),
  },
}

export const Code: Story = {
  args: {
    tone: "success",
    icon: <KeyRound />,
    title: "482 913",
    titleStyle: "code",
    children: "Sign-in code · expires 14:32",
    actions: <CopyButton copyLabel="Copy code" onClick={fn()} />,
  },
}

export const Mono: Story = {
  args: {
    tone: "warn",
    icon: <Package />,
    title: "EX-2041-7781",
    titleStyle: "mono",
    children: "Arrives today · tracked in Wallet",
    actions: (
      <Button size="sm" onClick={fn()}>
        Open
      </Button>
    ),
  },
}

export const TitleOnly: Story = { args: { children: undefined } }

export const BodyOnly: Story = { args: { title: undefined, icon: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <Callout {...args} title={text.unbroken} actions={longButton}>
        {text.long}
      </Callout>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Callout {...args} title="هذا ليس مخزنًا آمنًا">
        تُحفظ القيم بشكل عادي.
      </Callout>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Callout {...args} />
    </LookGrid>
  ),
}

export const Bar: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  args: {
    variant: "bar",
    tone: "info",
    role: "status",
    icon: <Info />,
    title: "3 edits are waiting to be sent.",
    children: "Subscribers still get last week’s issue until you send.",
    actions: (
      <Button size="sm" variant="primary" onClick={fn()}>
        Review and send
      </Button>
    ),
  },
}

export const BarTones: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: () => (
    <Stack>
      {tones.map(([tone, icon, title]) => (
        <Callout key={tone} variant="bar" tone={tone} icon={icon} title={title} className="w-full">
          A sentence that explains what happened.
        </Callout>
      ))}
    </Stack>
  ),
}

export const BarLongText: Story = {
  render: () => (
    <Narrow width={280}>
      <Callout variant="bar" tone="info" title={text.long} actions={longButton}>
        {text.unbroken}
      </Callout>
    </Narrow>
  ),
}
