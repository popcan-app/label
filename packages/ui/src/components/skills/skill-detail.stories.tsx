import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Play } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import type { RunSummary } from "./run-list"
import { SkillDetail, type SkillCapability, type SkillParam } from "./skill-detail"

const capabilities: SkillCapability[] = [
  { id: "launch", label: "Opens Greenleaf Market" },
  { id: "tap", label: "Taps and types" },
  { id: "vault", label: "Reads greenleaf-login from the vault", risky: true, description: "Uses a saved password" },
  { id: "net", label: "Sends requests to example.com", risky: true },
]

const params: SkillParam[] = [
  { name: "maxPromos", type: "number", defaultValue: "20", description: "Stop after this many promotions" },
  { name: "store", type: "string", required: true, description: "Which store to pick when the app asks" },
  { name: "dryRun", type: "boolean", defaultValue: "false" },
]

const runs: RunSummary[] = [
  { id: "41", label: "#41", device: "Pixel-ish 6.1″", startedText: "Today 14:02", durationMs: 72_000, result: "ok" },
  {
    id: "40",
    label: "#40",
    device: "Pixel-ish 6.1″",
    startedText: "Today 08:00",
    durationMs: 58_000,
    result: "failed",
  },
]

const bars = many(28, (index) => ({ x: index * 4, width: index % 3 === 0 ? 3 : index % 2 ? 1 : 2 }))

const barcode = (
  <svg role="img" aria-label="Barcode 4006381333931" viewBox="0 0 112 40" className="h-10 w-28 fill-current">
    {bars.map((bar) => (
      <rect key={bar.x} x={bar.x} y={0} width={bar.width} height={40} />
    ))}
  </svg>
)

const runAction = (
  <Button variant="agent" size="sm" onClick={fn()}>
    <Play aria-hidden />
    <span className="truncate">Run</span>
  </Button>
)

const meta = {
  title: "Components/Skills/SkillDetail",
  component: SkillDetail,
  args: {
    name: "Greenleaf: activate promos",
    description: "Opens the Offers tab and activates every promotion that does not need a coupon code.",
    entry: "greenleaf/activate-promos.ts",
    sourceText: "main · a1c9e2f · Today 14:05",
    onOpenSource: fn(),
    capabilities,
    params,
    output: { text: '{ "done": 6, "total": 7 }', language: "json", barcode, caption: "4006381333931" },
    runs,
    onOpenRun: fn(),
    actions: runAction,
  },
  decorators: [(Story) => <div className="max-w-2xl min-w-0">{Story()}</div>],
} satisfies Meta<typeof SkillDetail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TextOutputOnly: Story = { args: { output: { text: "Parcel 1: out for delivery\nParcel 2: delivered" } } }

export const BarcodeOnly: Story = { args: { output: { barcode, caption: "4006381333931" } } }

export const Empty: Story = {
  args: { capabilities: [], params: [], output: undefined, runs: [], sourceText: undefined },
}

export const RunsLoading: Story = { args: { runs: [], runsLoading: true } }

export const LongText: Story = {
  args: {
    name: text.long,
    description: `${text.long} ${text.unbroken}`,
    entry: `${text.unbroken}/${text.unbroken}.ts`,
    capabilities: [{ id: "x", label: text.long, risky: true }],
    params: [{ name: text.unbroken, type: "string", defaultValue: text.unbroken, description: text.long }],
    output: { text: text.unbroken, barcode, caption: text.unbroken },
  },
  render: (args) => (
    <Narrow width={300}>
      <SkillDetail {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    name: "تفعيل العروض",
    description: "يفتح تبويب العروض ويفعّل كل عرض.",
    labels: { capabilities: "الصلاحيات", risky: "خطر", params: "المعاملات", output: "المخرجات", runs: "التشغيلات" },
  },
  render: (args) => (
    <div dir="rtl">
      <SkillDetail {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { params: [], runs: [] },
  render: (args) => (
    <LookGrid>
      <SkillDetail {...args} />
    </LookGrid>
  ),
}
