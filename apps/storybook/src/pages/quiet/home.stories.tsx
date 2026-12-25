import { sampleBars, sampleFaces, sampleMatrix, sampleWidgetNow, text } from "@popcan/storybook-kit"
import {
  AddWidgetTile,
  AppIcon,
  Button,
  ChatComposer,
  ComposerPicker,
  DropdownMenuItem,
  NeedsYouAction,
  NeedsYouRow,
  NeedsYouStrip,
  OptionPrompt,
  parseWidget,
  WidgetCard,
  WidgetChart,
  WidgetCode,
  type WidgetColor,
  WidgetFace,
  WidgetList,
  WidgetMosaic,
  WidgetMosaicItem,
  WidgetPicture,
  type WidgetSize,
  WidgetStat,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot } from "lucide-react"
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { QuietPage } from "./content"

const agents = [
  { value: "built-in", label: "Built-in agent" },
  { value: "coding", label: "Coding assistant" },
]
const botIcon = <Bot aria-hidden />
const agentSettings = <DropdownMenuItem onSelect={fn()}>Settings, Agents</DropdownMenuItem>
const ideas = ["Order the weekly basket", "Where are my parcels", "Show my gym code"]
const market = <AppIcon name="Greenleaf Market" color="green" size="md" />
const bank = <AppIcon name="Bankly" color="teal" size="md" />
const shop = <AppIcon name="Test Shop" color="violet" size="md" />
const coupons = [
  { value: "BREAD20", label: "BREAD20", description: "20% off fresh bread" },
  { value: "FREESHIP", label: "FREESHIP", description: "Free delivery" },
]

interface Tile {
  id: string
  title: string
  size: WidgetSize
  card: ReactNode
}

function flat(id: string, title: string, size: WidgetSize, color: WidgetColor, body: ReactNode): Tile {
  const card = (
    <WidgetCard title={title} flat={color} hideHeader maker="Built-in agent">
      {body}
    </WidgetCard>
  )
  return { id, title, size, card }
}

function face(id: keyof typeof sampleFaces, title: string, size: WidgetSize): Tile {
  const parsed = parseWidget(sampleFaces[id])
  const card = parsed.ok && <WidgetFace widget={parsed.value} size={size} now={sampleWidgetNow} onAction={fn()} />
  return { id, title, size, card }
}

const tiles: Tile[] = [
  flat(
    "loyalty",
    "Greenleaf card",
    "m",
    "green",
    <>
      <p className="flex min-w-0 items-baseline justify-between gap-3 text-md font-semibold">
        <span className="min-w-0 truncate">Greenleaf Market</span>
        <span className="shrink-0 tabular-nums">18,450 pts</span>
      </p>
      <WidgetCode
        kind="barcode"
        bars={sampleBars(61, 11)}
        label="Greenleaf card barcode"
        caption="GL 4400 1234 5678"
        className="mt-auto rounded-xl px-3.5 py-3"
      />
    </>,
  ),
  flat(
    "steps",
    "Steps",
    "s",
    "pink",
    <>
      <WidgetStat value="7,812" unit="steps" />
      <WidgetPicture>
        <WidgetChart
          kind="bar"
          values={[2, 3, 14, 38, 22, 12, 30, 64, 18, 10]}
          label="Steps per hour since 05:00"
          className="mt-0 h-9 gap-1"
        />
      </WidgetPicture>
    </>,
  ),
  flat(
    "dinner",
    "Next event",
    "s",
    "violet",
    <>
      <WidgetStat value="19:00" />
      <WidgetPicture className="text-sm font-semibold">Dinner with Mira at Café Example</WidgetPicture>
    </>,
  ),
  flat(
    "spend",
    "Grocery spend",
    "l",
    "indigo",
    <>
      <WidgetStat value="€87" caption="Groceries this week, €33 left of €120" />
      <WidgetPicture className="mt-3 flex flex-1">
        <WidgetChart
          kind="bar"
          values={[84, 112, 96, 140, 101, 87]}
          labels={["Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Now"]}
          label="Grocery spend per week, last six weeks"
          className="mt-0"
        />
      </WidgetPicture>
    </>,
  ),
  face("parcel", "Parcel", "m"),
  flat(
    "gym",
    "Gym entry",
    "s",
    "teal",
    <WidgetCode kind="qr" modules={sampleMatrix(25, 7)} label="Gym entry code" className="rounded-xl" />,
  ),
  face("coffee", "Coffee card", "s"),
  flat(
    "server",
    "Server and phone",
    "m",
    "slate",
    <>
      <WidgetStat value="37%" unit="server load" />
      <WidgetPicture>
        <WidgetChart
          kind="bar"
          values={[22, 30, 28, 41, 55, 38, 34, 46, 62, 48, 40, 37]}
          label="Server load over the last hour"
          className="mt-0 h-9 gap-1"
        />
      </WidgetPicture>
    </>,
  ),
  flat(
    "price",
    "Shopping",
    "m",
    "amber",
    <WidgetList
      items={[
        { id: "milk", title: "Milk", detail: "Greenleaf, until Sunday", value: "€0.99" },
        { id: "bread", title: "Fresh bread", detail: "20% off with a code", value: "€1.80" },
      ]}
    />,
  ),
]

function Needs({ initial }: { initial: Record<string, string> }) {
  const [done, setDone] = useState(initial)
  const settle = useCallback((id: string, answer: string) => setDone((old) => ({ ...old, [id]: answer })), [])
  const pay = useMemo(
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
  const sign = useMemo(
    () => <NeedsYouAction onClick={() => settle("sign", "Signed in")}>Open phone</NeedsYouAction>,
    [settle],
  )
  const coupon = useMemo(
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
        actions={pay}
      />
      <NeedsYouRow
        media={bank}
        title="Bankly wants a fingerprint to sign in"
        detail="Built-in agent, monthly statement"
        time="14:09"
        done={done.sign}
        actions={sign}
      />
      <NeedsYouRow
        media={shop}
        title="Which coupon should I test?"
        detail="Assistant on the laptop"
        time="14:03"
        done={done.coupon}
        answer={coupon}
      />
    </NeedsYouStrip>
  )
}

function Widgets({ initial, startArranging }: { initial: readonly Tile[]; startArranging: boolean }) {
  const [list, setList] = useState(initial)
  const [arranging, setArranging] = useState(startArranging)
  const move = (from: number, by: number) => {
    const tile = list[from]
    if (tile) setList(list.toSpliced(from, 1).toSpliced(from + by, 0, tile))
  }
  return (
    <section aria-labelledby="quiet-home-widgets" className="min-w-0">
      <div className="flex min-h-7 min-w-0 items-center justify-between gap-2">
        <h2 id="quiet-home-widgets" className="text-sm font-medium">
          Widgets
        </h2>
        <Button variant="quiet" className="-me-2" aria-pressed={arranging} onClick={() => setArranging(!arranging)}>
          {arranging ? "Done" : "Arrange"}
        </Button>
      </div>
      <div className="mt-2">
        <WidgetMosaic arranging={arranging}>
          {list.map((tile, at) => (
            <WidgetMosaicItem
              key={tile.id}
              size={tile.size}
              title={tile.title}
              onEarlier={at > 0 ? () => move(at, -1) : undefined}
              onLater={at < list.length - 1 ? () => move(at, 1) : undefined}
              onRemove={() => setList(list.filter((one) => one.id !== tile.id))}
            >
              {tile.card}
            </WidgetMosaicItem>
          ))}
          {(arranging || list.length === 0) && (
            <WidgetMosaicItem>
              <AddWidgetTile onClick={fn()} />
            </WidgetMosaicItem>
          )}
        </WidgetMosaic>
      </div>
    </section>
  )
}

interface QuietHomeProps {
  greeting?: string
  answered?: Record<string, string>
  needs?: boolean
  widgets?: readonly Tile[]
  arranging?: boolean
}

const noneAnswered: Record<string, string> = {}
const noTiles: readonly Tile[] = []

function QuietHome({
  greeting = "Good afternoon, Alex",
  answered = noneAnswered,
  needs = true,
  widgets = tiles,
  arranging = false,
}: QuietHomeProps) {
  const input = useRef<HTMLTextAreaElement>(null)
  const [task, setTask] = useState("")
  const [agent, setAgent] = useState("built-in")
  const picker = useMemo(
    () => (
      <ComposerPicker icon={botIcon} options={agents} value={agent} onValueChange={setAgent}>
        {agentSettings}
      </ComposerPicker>
    ),
    [agent],
  )
  return (
    <QuietPage page="home">
      <div className="mx-auto grid w-full max-w-225 min-w-0 gap-5 px-4 pt-5 pb-10 md:px-5 md:pt-10">
        <div className="min-w-0">
          <h1 className="text-2xl font-medium tracking-tight [overflow-wrap:anywhere] md:text-3xl">{greeting}</h1>
          <ChatComposer
            variant="borderless"
            inputRef={input}
            label="New task"
            placeholder="Ask an agent to do something on your phone"
            sendLabel="Start"
            value={task}
            onValueChange={setTask}
            onSend={fn()}
            onAttach={fn()}
            context={picker}
            className="mt-4"
          />
          <div className="mt-1.5 flex min-w-0 flex-wrap gap-1">
            {ideas.map((idea) => (
              <Button
                key={idea}
                variant="quiet"
                onClick={() => {
                  setTask(idea)
                  input.current?.focus()
                }}
              >
                {idea}
              </Button>
            ))}
          </div>
        </div>
        {needs ? <Needs initial={answered} /> : <NeedsYouStrip count={0} />}
        <Widgets initial={widgets} startArranging={arranging} />
      </div>
    </QuietPage>
  )
}

const meta = {
  title: "Pages/Quiet home",
  component: QuietHome,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof QuietHome>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Answered: Story = { args: { answered: { pay: "Allowed", coupon: "Answered: BREAD20" } } }

export const NothingNeedsYou: Story = { args: { needs: false } }

export const Arranging: Story = { args: { arranging: true } }

export const NoWidgets: Story = { args: { needs: false, widgets: noTiles } }

export const LongText: Story = {
  args: {
    greeting: `Good afternoon, ${text.unbroken}`,
    widgets: [flat("long", text.long, "m", "red", <WidgetStat value={text.unbroken} caption={text.long} />)],
  },
}

export const Narrow: Story = { decorators: [(Story) => <div className="max-w-97.5">{Story()}</div>] }

export const RightToLeft: Story = {
  args: { greeting: "مساء الخير يا أليكس", arranging: true },
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
}
