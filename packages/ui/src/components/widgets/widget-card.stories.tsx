import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, Coins, Ellipsis, Package, Quote, Sparkles, Star } from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { sampleMatrix } from "./samples"
import {
  WidgetButton,
  WidgetCard,
  WidgetDivider,
  WidgetImage,
  WidgetList,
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
  args: { size: "m", menu },
  render: (args) => (
    <WidgetCard {...args}>
      <WidgetStat value="18,450" unit="pts" delta="+1,200" caption="this week" />
      <WidgetChart kind="spark" values={trend} label="Points over the last month" bleed />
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
        <WidgetList items={parcels} />
      </WidgetCard>
      <WidgetCard title="Note" icon={icons.quote} accent="agent" tone="tint">
        <WidgetText>The bakery offer ends on Sunday; use it before the weekend.</WidgetText>
        <WidgetUpdated at={now - 3 * 3_600_000} now={now} by="Built-in agent" />
      </WidgetCard>
      <WidgetCard title="Offers activated" accent="brand" tone="solid" hideHeader>
        <WidgetProgress value={6} max={8} label="Offers activated" valueText="6/8" caption="Offers activated" />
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
