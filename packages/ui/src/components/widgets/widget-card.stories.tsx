import { LookGrid, many, Narrow, sampleMatrix, text } from "@popcan/storybook-kit"
import { sampleOwnColors } from "@popcan/tokens/widget-samples"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Camera,
  Coins,
  Ellipsis,
  MessageSquare,
  Package,
  Quote,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Zap,
} from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { appColors } from "../launcher/tint"
import {
  WidgetButton,
  WidgetCard,
  WidgetDivider,
  WidgetImage,
  WidgetList,
  WidgetPicture,
  WidgetProgress,
  WidgetRow,
  WidgetStat,
  WidgetText,
  WidgetTier,
  WidgetUpdated,
} from "./widget-card"
import { WidgetChart } from "./widget-chart"
import { WidgetCode } from "./widget-code"

const now = 1_800_000_000_000
const trend = [12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45]
const qr = sampleMatrix(21, 9)
const icons = {
  coins: <Coins />,
  package: <Package />,
  quote: <Quote />,
  star: <Star />,
  camera: <Camera />,
  sparkles: <Sparkles />,
}
const menu = (
  <IconButton label="Widget menu" size="sm" onClick={fn()}>
    <Ellipsis />
  </IconButton>
)
const parcels = [
  { id: "p1", title: "EX 4471 2210", detail: "Out for delivery", value: "Today", status: "ok" as const },
  { id: "p2", title: "EX 9902 1145", detail: "Waiting at the locker", value: "2 d", status: "warn" as const },
  { id: "p3", title: "EX 1180 7731", detail: "Label created", value: "Dec 9", status: "off" as const },
]
const imageSrc =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' opacity='.3'/></svg>"

const meta = {
  title: "Components/Widgets/WidgetCard",
  component: WidgetCard,
  args: { title: "Greenleaf points", icon: icons.coins, accent: "ok", tone: "plain" },
  decorators: [(Story) => <div className="grid w-96 max-w-full auto-rows-42 grid-cols-2 gap-3.5">{Story()}</div>],
} satisfies Meta<typeof WidgetCard>

export default meta
type Story = StoryObj<typeof meta>

function Grid({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full max-w-3xl auto-rows-42 grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3.5">
      {children}
    </div>
  )
}

export const Balance: Story = {
  args: { size: "m", tone: "tint", menu, maker: "Built-in agent", updated: "14:03" },
  render: (args) => (
    <WidgetCard {...args}>
      <WidgetStat value="18,450" unit="pts" delta="+1,200" caption="this week" />
      <WidgetChart values={trend} label="Points over the last month" bleed />
    </WidgetCard>
  ),
}

export const MenuShown: Story = {
  args: { menu, menuShown: true, maker: "Claude via MCP" },
  render: (args) => (
    <WidgetCard {...args}>
      <WidgetStat value="42" unit="items" />
    </WidgetCard>
  ),
}

export const WithFooter: Story = {
  args: {
    title: "Needs you",
    footer: (
      <button type="button" className="text-xs font-medium text-agent" onClick={fn()}>
        Open Inbox
      </button>
    ),
  },
  render: (args) => (
    <WidgetCard {...args} size="m">
      <WidgetStat value="3" unit="need you" />
    </WidgetCard>
  ),
}

export const HeaderAside: Story = {
  args: {
    title: "lab.example.net",
    mono: true,
    aside: <span className="text-2xs text-muted-foreground">Primary</span>,
  },
  render: (args) => (
    <WidgetCard {...args} size="m">
      <WidgetStat value="37%" unit="CPU" />
    </WidgetCard>
  ),
}

export const Flush: Story = {
  args: { flush: true, hideHeader: true, size: "m", menu },
  render: (args) => (
    <WidgetCard {...args}>
      <div className="grid size-full place-items-center rounded-3xl bg-muted text-xs text-muted-foreground">
        Any face fills a flush card
      </div>
    </WidgetCard>
  ),
}

export const Tones: Story = {
  decorators: [(Story) => <Grid>{Story()}</Grid>],
  render: (args) => (
    <>
      {(["plain", "tint", "solid"] as const).map((tone) =>
        (["primary", "brand", "agent", "ok", "warn", "danger"] as const).map((accent) => (
          <WidgetCard key={`${tone}-${accent}`} {...args} tone={tone} accent={accent} title={`${tone} ${accent}`}>
            <WidgetStat value="42" unit="items" delta="+3" />
            <WidgetUpdated at={now - 300_000} now={now} />
          </WidgetCard>
        )),
      )}
    </>
  ),
}

export const Blocks: Story = {
  decorators: [(Story) => <Grid>{Story()}</Grid>],
  render: () => (
    <>
      <WidgetCard title="Parcels" icon={icons.package} accent="warn" size="m" menu={menu}>
        <WidgetList items={parcels} mono />
      </WidgetCard>
      <WidgetCard title="Note" icon={icons.quote} accent="agent" tone="tint">
        <WidgetText>The bakery offer ends on Sunday; use it before the weekend.</WidgetText>
        <WidgetUpdated at={now - 3 * 3_600_000} now={now} by="Built-in agent" />
      </WidgetCard>
      <WidgetCard title="Offers activated" accent="brand" tone="solid" hideHeader>
        <WidgetProgress
          value={6}
          max={8}
          label="Offers activated"
          valueText="6"
          suffix="/8"
          caption="Offers activated"
        />
      </WidgetCard>
      <WidgetCard title="Tier" icon={icons.star} accent="ok">
        <WidgetTier name="Gold" value={74} label="Progress to Platinum" next="Platinum at 25,000" />
        <WidgetUpdated at={now - 60_000} now={now} />
      </WidgetCard>
      <WidgetCard title="Entry code" hideHeader>
        <WidgetCode kind="qr" modules={qr} label="Entry code" className="min-h-0 flex-1" />
        <WidgetUpdated>Scan at the entrance</WidgetUpdated>
      </WidgetCard>
      <WidgetCard title="Scan a receipt" icon={icons.camera} accent="primary" tone="solid">
        <WidgetText>Add this week's receipts to the budget.</WidgetText>
        <WidgetButton onClick={fn()}>Scan</WidgetButton>
      </WidgetCard>
      <WidgetCard title="Week" icon={icons.sparkles} accent="agent" size="m">
        <WidgetRow>
          <WidgetStat value="31" caption="offers" />
          <WidgetStat value="€4.20" caption="saved" />
        </WidgetRow>
        <WidgetDivider />
        <WidgetChart
          kind="bar"
          values={[4, 7, 3, 9, 6, 2, 8]}
          labels={["M", "T", "W", "T", "F", "S", "S"]}
          label="Offers per day"
        />
      </WidgetCard>
      <WidgetCard title="Receipt" size="m">
        <WidgetImage src={imageSrc} alt="A grey placeholder receipt" />
      </WidgetCard>
    </>
  ),
}

const zapIcon = <Zap />
const shieldIcon = <Shield />
const cacheIcon = <RefreshCw />
const requestsIcon = <MessageSquare />
const budgetRing = <WidgetProgress variant="mini" value={59} label="Monthly budget used" />
const emptyRing = <WidgetProgress variant="mini" value={0} label="Monthly budget used" />
const overRing = <WidgetProgress variant="mini" value={104} label="Monthly budget used" />
const halfRing = <WidgetProgress variant="mini" value={42} label="Used" />
const rtlRing = <WidgetProgress variant="mini" value={59} label="المستخدم" />

export const UsageTiles: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(11.875rem,1fr))] gap-3.5">
      <WidgetCard title="Spent" icon={zapIcon} accent="agent" tone="solid" tile>
        <WidgetStat variant="tile" value="$14.82" caption="estimated · last 30 days" />
      </WidgetCard>
      <WidgetCard title="Monthly budget" icon={shieldIcon} accent="primary" tone="tint" tile>
        <WidgetStat variant="tile" value="59%" caption="$14.82 of $25.00" aside={budgetRing} />
      </WidgetCard>
      <WidgetCard title="Cache" icon={cacheIcon} accent="ok" tone="tint" tile>
        <WidgetStat variant="tile" value="61%" caption="of input read from cache · saved ~$36.20" />
      </WidgetCard>
      <WidgetCard title="Requests" icon={requestsIcon} accent="primary" tile>
        <WidgetStat variant="tile" value="12,230" caption="38.1M tokens in all" />
      </WidgetCard>
    </div>
  ),
}

export const UsageTileStates: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(11.875rem,1fr))] gap-3.5">
      <WidgetCard title="Monthly budget" icon={shieldIcon} accent="primary" tone="tint" tile>
        <WidgetStat variant="tile" value="0%" caption="$0.00 of $25.00" aside={emptyRing} />
      </WidgetCard>
      <WidgetCard title="Monthly budget" icon={shieldIcon} accent="warn" tone="tint" tile>
        <WidgetStat variant="tile" value="104%" caption="Over budget · AI tasks paused" aside={overRing} />
      </WidgetCard>
      <WidgetCard title="Spent" icon={zapIcon} accent="agent" tone="solid" tile loading />
      <WidgetCard title="Cache" icon={cacheIcon} accent="ok" tone="tint" tile error="No usage data yet." />
      <Narrow width={190}>
        <WidgetCard title={text.long} icon={shieldIcon} accent="primary" tone="tint" tile>
          <WidgetStat variant="tile" value={text.unbroken} caption={text.long} aside={halfRing} />
        </WidgetCard>
      </Narrow>
      <div dir="rtl">
        <WidgetCard title="الميزانية الشهرية" icon={shieldIcon} accent="primary" tone="tint" tile>
          <WidgetStat variant="tile" value="59%" caption="14.82 من 25.00" aside={rtlRing} />
        </WidgetCard>
      </div>
    </div>
  ),
}

export const Loading: Story = { args: { loading: true } }

export const ErrorState: Story = { args: { error: "Couldn't read the app. It may have signed out." } }

export const LongText: Story = {
  decorators: [(Story) => <Narrow width={200}>{Story()}</Narrow>],
  render: (args) => (
    <WidgetCard {...args} title={text.long} menu={menu}>
      <WidgetStat value={text.unbroken} unit="pts" caption={text.long} />
      <WidgetList items={[{ id: "a", title: text.unbroken, detail: text.long, value: "1" }]} />
    </WidgetCard>
  ),
}

export const ManyAndZeroItems: Story = {
  decorators: [(Story) => <Grid>{Story()}</Grid>],
  render: (args) => (
    <>
      <WidgetCard {...args} title="Many parcels" size="l">
        <WidgetList
          items={many(40, (i) => ({ id: `p${i}`, title: `EX ${1000 + i}`, detail: "In transit", value: `${i} d` }))}
          maxItems={6}
        />
      </WidgetCard>
      <WidgetCard {...args} title="No parcels">
        <WidgetList items={[]} empty="No parcels on the way" />
      </WidgetCard>
    </>
  ),
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  render: (args) => (
    <WidgetCard {...args} title="نقاط المتجر" size="m" menu={menu}>
      <WidgetStat value="18,450" unit="نقطة" delta="+1,200" caption="هذا الأسبوع" />
      <WidgetTier name="ذهبي" value={74} label="التقدم" />
    </WidgetCard>
  ),
}

export const AllLooks: Story = {
  decorators: [(Story) => <LookGrid>{Story()}</LookGrid>],
  render: (args) => (
    <div className="grid auto-rows-42 grid-cols-2 gap-2">
      <WidgetCard {...args} tone="tint">
        <WidgetStat value="18,450" unit="pts" />
      </WidgetCard>
      <WidgetCard {...args} tone="solid" accent="agent">
        <WidgetStat value="7" unit="of 10" />
      </WidgetCard>
    </div>
  ),
}

const spend = [84, 112, 96, 140, 101, 87]
const weeks = ["O26", "N2", "N9", "N16", "N23", "Now"]

export const Flat: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3">
      <WidgetCard title="Next event" flat="violet" icon={icons.star} hideHeader maker="Built-in agent">
        <WidgetStat value="19:00" />
        <WidgetPicture className="text-sm font-semibold">Dinner with Mira at Café Example</WidgetPicture>
      </WidgetCard>
      <WidgetCard title="Grocery spend" flat="indigo" menu={menu} menuShown>
        <WidgetStat value="€87" caption="of €120 this week" />
        <WidgetChart kind="bar" values={spend} labels={weeks} label="Grocery spend per week" />
      </WidgetCard>
      <WidgetCard title="Parcels" flat="amber">
        <WidgetList items={parcels} mono />
      </WidgetCard>
      <WidgetCard title="Points" flat="green">
        <WidgetStat value="18,450" unit="pts" delta="+1,200" caption="this week" />
        <WidgetChart values={trend} label="Points over the last month" bleed />
      </WidgetCard>
      <WidgetCard title="Gym entry" flat="teal">
        <WidgetCode kind="qr" modules={qr} label="Gym entry code" />
      </WidgetCard>
      <WidgetCard title="Runs" flat="slate">
        <WidgetChart
          kind="stacked-bar"
          label="Runs per day"
          series={[
            { id: "ok", label: "Done", tone: "ok", values: [3, 5, 4] },
            { id: "bad", label: "Failed", tone: "danger", values: [1, 0, 2] },
          ]}
        />
      </WidgetCard>
      <WidgetCard title="Promos" flat="pink">
        <WidgetProgress value={6} max={7} label="Promos activated" valueText="6" suffix="/7" />
      </WidgetCard>
      <WidgetCard title="Tier" flat="red">
        <WidgetTier name="Gold" value={70} label="To Platinum" next="300 points to Platinum" />
        <WidgetButton variant="ghost">Open the card</WidgetButton>
      </WidgetCard>
      <WidgetCard title="Loading" flat="sky" loading />
      <WidgetCard title="Failed" flat="orange" error="Could not read the app" />
    </div>
  ),
}

export const FlatColors: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
      {[...appColors, ...sampleOwnColors].map((color) => (
        <WidgetCard key={color} title={color} flat={color}>
          <WidgetStat value="42" caption="this week" />
          <WidgetPicture className="text-xs font-medium">On the panel</WidgetPicture>
        </WidgetCard>
      ))}
    </div>
  ),
}

export const FlatLongText: Story = {
  render: () => (
    <Narrow width={180}>
      <WidgetCard title={text.long} flat="indigo" menu={menu} menuShown>
        <WidgetStat value={text.unbroken} caption={text.long} />
        <WidgetPicture className="text-sm [overflow-wrap:anywhere]">{text.unbroken}</WidgetPicture>
      </WidgetCard>
    </Narrow>
  ),
}

export const FlatRightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="w-52">
      <WidgetCard title="الموعد التالي" flat="violet" menu={menu} menuShown>
        <WidgetStat value="19:00" />
        <WidgetPicture className="text-sm font-semibold">عشاء مع ميرا</WidgetPicture>
      </WidgetCard>
    </div>
  ),
}

export const FlatLooks: Story = {
  render: () => (
    <LookGrid>
      <WidgetCard title="Parcels" flat="amber">
        <WidgetList items={parcels} maxItems={2} />
      </WidgetCard>
    </LookGrid>
  ),
}
