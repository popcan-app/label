import { LookGrid, many, Narrow, sampleMatrix, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, Camera, HardDriveDownload, Package, Play } from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { WidgetCard, WidgetProgress, WidgetStat } from "./widget-card"
import { WidgetCode } from "./widget-code"
import {
  WidgetCaption,
  WidgetCta,
  WidgetGallery,
  WidgetRing,
  WidgetShortcuts,
  type WidgetShortcut,
} from "./widget-tiles"

const shortcuts: WidgetShortcut[] = [
  { id: "promos", label: "Promos", icon: <Play />, accent: "ok", title: "greenleaf/activate-promos.ts" },
  { id: "backup", label: "Back up", icon: <HardDriveDownload />, accent: "primary", title: "system/daily-backup.ts" },
  { id: "clear", label: "Clear", icon: <Bell />, accent: "warn", title: "system/clear-notifications.ts" },
  { id: "parcels", label: "Parcels", icon: <Package />, accent: "agent", title: "parcelo/track-parcels.ts" },
]

const shot = (shade: number) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'><rect width='16' height='9' opacity='.${shade}'/></svg>`

const shots = [
  { id: "g1", label: "Offers tab", failed: true, src: shot(3) },
  { id: "g2", label: "Sign-in wall", failed: true, src: shot(4) },
  { id: "g3", label: "Coupon field", src: shot(2) },
  { id: "g4", label: "Cart", src: shot(5) },
]

const camera = <Camera />
const promosCaption = <WidgetCaption title="Promos" detail="activated" className="pt-0" />

const meta = {
  title: "Components/Widgets/WidgetTiles",
  component: WidgetCta,
  args: { icon: camera, text: "Scan the QR at the till", action: "Scan", onAction: fn() },
  decorators: [(Story) => <div className="grid w-96 max-w-full auto-rows-42 grid-cols-2 gap-3.5">{Story()}</div>],
} satisfies Meta<typeof WidgetCta>

export default meta
type Story = StoryObj<typeof meta>

function Grid({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full max-w-3xl auto-rows-42 grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3.5">
      {children}
    </div>
  )
}

export const Cta: Story = {
  render: (args) => (
    <WidgetCard title="Activate a loyalty card" accent="agent" tone="solid" hideHeader>
      <WidgetCta {...args} />
    </WidgetCard>
  ),
}

export const Tiles: Story = {
  decorators: [(Story) => <Grid>{Story()}</Grid>],
  render: (args) => (
    <>
      <WidgetCard title="Activate a loyalty card" accent="agent" tone="solid" hideHeader>
        <WidgetCta {...args} />
      </WidgetCard>
      <WidgetCard title="Shortcuts" accent="brand" size="m">
        <WidgetShortcuts items={shortcuts} onRun={fn()} />
      </WidgetCard>
      <WidgetCard title="Gym entry" accent="danger" hideHeader>
        <WidgetCode kind="qr" modules={sampleMatrix(25, 7)} label="Gym entry code" />
        <WidgetCaption title="Gym entry" detail="Valid today" />
      </WidgetCard>
      <WidgetCard title="Steps" accent="ok" hideHeader>
        <div className="flex min-w-0 items-start justify-between gap-1.5">
          <WidgetStat value="7,812" caption="of 10,000" />
          <WidgetRing value={78} label="78% of the daily goal" className="mt-1.5" />
        </div>
        <WidgetCaption title="Steps" />
      </WidgetCard>
      <WidgetCard title="Promos" accent="agent" tone="solid" hideHeader>
        <WidgetProgress value={6} max={7} label="Promos activated" valueText="6" suffix="/7" caption={promosCaption} />
      </WidgetCard>
      <WidgetCard title="Failed run screenshots" accent="agent" size="w">
        <WidgetGallery items={shots} onOpen={fn()} />
      </WidgetCard>
    </>
  ),
}

export const EmptyAndMany: Story = {
  decorators: [(Story) => <Grid>{Story()}</Grid>],
  render: () => (
    <>
      <WidgetCard title="No shortcuts" size="m">
        <WidgetShortcuts items={[]} />
      </WidgetCard>
      <WidgetCard title="Many shortcuts" size="m">
        <WidgetShortcuts
          items={many(12, (i) => ({ id: `s${i}`, label: `Skill ${i}`, icon: <Play />, accent: "primary" as const }))}
        />
      </WidgetCard>
      <WidgetCard title="Many screenshots" size="w">
        <WidgetGallery
          items={many(40, (i) => ({ id: `g${i}`, label: `Step ${i}`, failed: i % 7 === 0, src: shot(2 + (i % 6)) }))}
        />
      </WidgetCard>
      <WidgetCard title="No screenshots" size="w">
        <WidgetGallery items={[]} />
      </WidgetCard>
    </>
  ),
}

export const LongText: Story = {
  decorators: [(Story) => <Narrow width={200}>{Story()}</Narrow>],
  render: (args) => (
    <WidgetCard title={text.long} accent="primary" tone="solid" hideHeader className="h-42">
      <WidgetCta {...args} text={text.long} action={text.unbroken} />
    </WidgetCard>
  ),
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  render: (args) => (
    <>
      <WidgetCard title="تفعيل" accent="agent" tone="solid" hideHeader>
        <WidgetCta {...args} text="امسح الرمز عند الصندوق" action="مسح" />
      </WidgetCard>
      <WidgetCard title="الخطوات" accent="ok" hideHeader>
        <WidgetRing value={30} label="30%" />
        <WidgetCaption title="الخطوات" detail="اليوم" />
      </WidgetCard>
    </>
  ),
}

export const AllLooks: Story = {
  decorators: [(Story) => <LookGrid>{Story()}</LookGrid>],
  render: (args) => (
    <div className="grid auto-rows-42 grid-cols-2 gap-2">
      <WidgetCard title="Activate" accent="agent" tone="solid" hideHeader>
        <WidgetCta {...args} />
      </WidgetCard>
      <WidgetCard title="Shortcuts" accent="brand">
        <WidgetShortcuts items={shortcuts.slice(0, 2)} className="grid-cols-2" />
      </WidgetCard>
    </div>
  ),
}
