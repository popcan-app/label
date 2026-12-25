import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Box, Car, KeyRound, MessageCircle, Repeat, ShieldCheck } from "lucide-react"
import { useCallback, useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { OptionPrompt } from "./inbox/option-prompt"
import { AppIcon } from "./launcher/app-icon"
import {
  NeedsYouAction,
  NeedsYouCard,
  NeedsYouItem,
  NeedsYouRow,
  type NeedsYouRowProps,
  NeedsYouStrip,
  type NeedsYouTone,
} from "./needs-you"

const carIcon = <Car />
const shieldIcon = <ShieldCheck />

const noneAnswered: Record<string, string> = {}

const meta = {
  title: "Components/NeedsYouCard",
  component: NeedsYouCard,
  args: { tone: "warn", icon: carIcon, value: "42 min", title: "Parking, zone B", action: "Extend", onClick: fn() },
  decorators: [(Story) => <div className="w-44">{Story()}</div>],
} satisfies Meta<typeof NeedsYouCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const cards: [NeedsYouTone, ReactNode, string, string, string][] = [
  ["warn", <Car key="c" />, "42 min", "Parking, zone B", "Extend"],
  ["primary", <Box key="b" />, "19:00", "Café Example, table for 2", "Show booking"],
  ["danger", <Repeat key="r" />, "Sat", "CloudNotes trial ends", "Cancel trial"],
  ["ok", <Box key="o" />, "8 days", "Return the earbuds", "Start return"],
  ["agent", <ShieldCheck key="a" />, "2", "Approvals waiting", "Open Inbox"],
  ["neutral", <Box key="n" />, "—", "Nothing urgent", "Open"],
]

export const Lane: Story = {
  decorators: [(Story) => <div className="w-full max-w-3xl">{Story()}</div>],
  render: () => (
    <ul className="grid min-w-0 auto-cols-[minmax(10.5rem,1fr)] grid-flow-col gap-2.5 overflow-x-auto pb-1">
      {cards.map(([tone, icon, value, title, action]) => (
        <li key={title} className="grid min-w-0">
          <NeedsYouCard tone={tone} icon={icon} value={value} title={title} action={action} onClick={fn()} />
        </li>
      ))}
    </ul>
  ),
}

export const NoValue: Story = { args: { value: undefined } }

export const NoAction: Story = { args: { action: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <NeedsYouCard {...args} value={text.unbroken} title={text.long} action={text.long} />
    </Narrow>
  ),
}

const items: [NeedsYouTone, ReactNode, string, string, string][] = [
  ["agent", <ShieldCheck key="s" />, "Allow a payment step?", "Built-in agent", "14:12"],
  ["primary", <KeyRound key="k" />, "Which coupon code should I use?", "Claude via MCP", "14:03"],
  ["ok", <MessageCircle key="m" />, "Mira: Are we still on for dinner tonight?", "Chatterly", "14:05"],
]

export const Items: Story = {
  decorators: [(Story) => <div className="w-80 rounded-2xl bg-agent-soft p-2">{Story()}</div>],
  render: () => (
    <ul className="grid min-w-0 gap-1">
      {items.map(([tone, icon, title, from, time]) => (
        <li key={title} className="min-w-0">
          <NeedsYouItem tone={tone} icon={icon} title={title} from={from} time={time} onClick={fn()} />
        </li>
      ))}
      <li className="min-w-0">
        <NeedsYouItem icon={shieldIcon} title={text.long} from={text.unbroken} onClick={fn()} />
      </li>
      <li className="min-w-0">
        <NeedsYouItem icon={shieldIcon} title="Disabled request" disabled />
      </li>
    </ul>
  ),
}

const market = <AppIcon name="Greenleaf Market" color="green" size="md" />
const bank = <AppIcon name="Bankly" color="teal" size="md" />
const shop = <AppIcon name="Test Shop" color="violet" size="md" />
const coupons = [
  { value: "BREAD20", label: "BREAD20", description: "20% off fresh bread" },
  { value: "FREESHIP", label: "FREESHIP", description: "Free delivery" },
]

type RowWords = Partial<Pick<NeedsYouRowProps, "title" | "detail">>

function StripDemo({
  answered = noneAnswered,
  open = false,
  words,
}: {
  answered?: Record<string, string>
  open?: boolean
  words?: RowWords
}) {
  const [done, setDone] = useState(answered)
  const settle = useCallback((id: string, answer: string) => setDone((old) => ({ ...old, [id]: answer })), [])
  const payActions = useMemo(
    () => (
      <>
        <Button variant="ghost" onClick={() => settle("pay", "Denied")}>
          Deny
        </Button>
        <NeedsYouAction onClick={() => settle("pay", "Allowed")}>Allow</NeedsYouAction>
      </>
    ),
    [settle],
  )
  const signAction = useMemo(
    () => <NeedsYouAction onClick={() => settle("sign", "Signed in")}>Open phone</NeedsYouAction>,
    [settle],
  )
  const couponAnswer = useMemo(
    () => (
      <OptionPrompt
        label="Coupon"
        options={coupons}
        allowCustom
        onSubmit={(answer) => settle("coupon", `Answered: ${answer.kind === "option" ? answer.value : answer.text}`)}
      />
    ),
    [settle],
  )
  return (
    <NeedsYouStrip count={3 - Object.keys(done).length}>
      <NeedsYouRow
        media={market}
        title="Pay €24.90 for the weekly basket?"
        detail="Built-in agent"
        time="14:12"
        done={done.pay}
        actions={payActions}
        {...words}
      />
      <NeedsYouRow
        media={bank}
        title="Bankly wants a fingerprint to sign in"
        detail="Built-in agent, monthly statement"
        time="14:09"
        done={done.sign}
        actions={signAction}
        {...words}
      />
      <NeedsYouRow
        media={shop}
        title="Which coupon should I test?"
        detail="Assistant on the laptop"
        time="14:03"
        defaultOpen={open}
        done={done.coupon}
        answer={couponAnswer}
        {...words}
      />
    </NeedsYouStrip>
  )
}

const wide = [(Story: () => ReactNode) => <div className="max-w-3xl">{Story()}</div>]

export const Strip: Story = { decorators: wide, render: () => <StripDemo /> }

export const StripQuestionOpen: Story = { decorators: wide, render: () => <StripDemo open /> }

export const StripAnswered: Story = {
  decorators: wide,
  render: () => <StripDemo open answered={{ pay: "Allowed", coupon: "Answered: BREAD20" }} />,
}

export const StripEmpty: Story = { decorators: wide, render: () => <NeedsYouStrip count={0} /> }

export const StripLongText: Story = {
  render: () => (
    <Narrow width={300}>
      <StripDemo open words={{ title: `${text.long} ${text.unbroken}`, detail: text.unbroken }} />
    </Narrow>
  ),
}

export const StripRightToLeft: Story = {
  decorators: wide,
  render: () => (
    <div dir="rtl">
      <StripDemo open words={{ title: "السماح بخطوة الدفع؟", detail: "الوكيل" }} />
    </div>
  ),
}

export const StripLooks: Story = {
  decorators: wide,
  render: () => (
    <LookGrid>
      <StripDemo answered={{ sign: "Signed in" }} />
    </LookGrid>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-2">
      <NeedsYouCard {...args} title="موقف السيارات" action="تمديد" />
      <NeedsYouItem icon={shieldIcon} title="السماح بخطوة الدفع؟" from="الوكيل" time="14:12" onClick={fn()} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NeedsYouCard {...args} />
    </LookGrid>
  ),
}

const limitNote = (
  <p>
    At most €30.00, from the saved card.{" "}
    <strong className="font-medium text-danger">A payment cannot be undone.</strong>
  </p>
)
const payAnswers = <NeedsYouAction>Pay</NeedsYouAction>

export const StripWithNote: Story = {
  decorators: wide,
  render: () => (
    <NeedsYouStrip count={2}>
      <NeedsYouRow
        media={market}
        title="Pay €24.90 to Greenleaf Market?"
        detail="Built-in agent"
        time="14:12"
        note={limitNote}
        onOpen={fn()}
        actions={payAnswers}
      />
      <NeedsYouRow media={shop} title={text.long} note={`${text.long} ${text.unbroken}`} actions={payAnswers} />
      <NeedsYouRow media={bank} title="Pay €9.00 to Bankly?" note={limitNote} actions={payAnswers} done="Paid" />
    </NeedsYouStrip>
  ),
}
