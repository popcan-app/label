import {
  Button,
  GoalMeter,
  KeyValueList,
  KeyValueRow,
  SegmentedControl,
  SegmentedControlItem,
  SpendBreakdown,
  SupportAmounts,
  formatMinor,
  selectionAmount,
  type SpendItem,
  type SupportSelection,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Heart } from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Frequency = "month" | "once"

const presets: Record<Frequency, readonly number[]> = {
  month: [300, 500, 1000, 2500],
  once: [500, 1500, 3000, 10_000],
}

const spending: SpendItem[] = [
  { id: "devices", label: "Test devices and SIMs", value: 38, tone: "primary" },
  { id: "servers", label: "Build and image servers", value: 27, tone: "agent" },
  { id: "domains", label: "Domains and email", value: 9, tone: "ok" },
  { id: "time", label: "Time for new features", value: 26, tone: "brand" },
]

const helps = [
  { id: "star", label: "Star the project", detail: "Takes a second" },
  { id: "tell", label: "Tell a friend", detail: "Share popcan.app" },
  { id: "bug", label: "Report a bug", detail: "Inbox → Support" },
].map((h) => ({
  id: h.id,
  label: <span className="text-foreground">{h.label}</span>,
  detail: <span className="text-muted-foreground">{h.detail}</span>,
}))

const story = [
  { id: "s1", when: "Nov 2025", text: "A weekend hack to read loyalty cards from an emulator." },
  { id: "s2", when: "Mar 2026", text: "First real device image; agents get eyes and hands through MCP." },
  { id: "s3", when: "Sep 2026", text: "Skills in TypeScript, backups and the built-in agent." },
  { id: "s4", when: "Dec 2026", text: "The project becomes Popcan, with a redesigned app." },
]

const euros = (value: number) => formatMinor(value * 100)
const percent = (value: number) => `${value}%`

function CanArt() {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden
      className="size-27.5 shrink-0 text-brand"
    >
      <path
        d="M34 40c0-6 11.6-10 26-10s26 4 26 10v52c0 6-11.6 10-26 10s-26-4-26-10z"
        fill="currentColor"
        fillOpacity={0.1}
      />
      <path d="M34 40c0 6 11.6 10 26 10s26-4 26-10" />
      <path d="M52 34l14 2" />
      <circle cx="46" cy="16" r="4" opacity={0.7} />
      <circle cx="64" cy="8" r="3" opacity={0.5} />
      <circle cx="78" cy="18" r="5" opacity={0.8} />
      <path d="M48 70c4 5 20 5 24 0" />
      <circle cx="50" cy="60" r="2" fill="currentColor" />
      <circle cx="70" cy="60" r="2" fill="currentColor" />
    </svg>
  )
}

function Heading({ id, first = false, children }: { id?: string; first?: boolean; children: ReactNode }) {
  return (
    <h2
      id={id}
      className={
        first
          ? "mx-1 mt-0.5 mb-1.5 text-label font-semibold text-muted-foreground"
          : "mx-1 mt-3.5 mb-1.5 text-label font-semibold text-muted-foreground"
      }
    >
      {children}
    </h2>
  )
}

const card = "squircle min-w-0 rounded-xl bg-surface inset-ring inset-ring-border"

function SupportPage({ initialFrequency = "month" }: { initialFrequency?: Frequency }) {
  const [frequency, setFrequency] = useState<Frequency>(initialFrequency)
  const [selection, setSelection] = useState<SupportSelection>({
    kind: "preset",
    amount: presets[initialFrequency][1] ?? 500,
  })
  const parsed = selectionAmount(selection)
  const period = frequency === "month" ? " a month" : ""
  return (
    <PageShell section="support" title="Support Popcan" subtitle="Free, open and ad-free">
      <div className="grid max-w-260 min-w-0 gap-5.5 px-4.5 py-4">
        <section aria-labelledby="sup-title" className="flex min-w-0 flex-wrap items-center gap-5">
          <CanArt />
          <div className="grid min-w-0 flex-1 basis-72">
            <h2 id="sup-title" className="text-xl leading-tight font-semibold tracking-tight">
              Keep the can popping
            </h2>
            <p className="mt-0.5 max-w-[64ch] text-sm leading-normal text-muted-foreground">
              Popcan is independent. No ads, no tracking, no investors. Your support pays for test devices, build
              servers and the time to make new device images.
            </p>
          </div>
        </section>

        <div className="grid min-w-0 items-start gap-4.5 md:grid-cols-2">
          <section aria-labelledby="sup-how" className={`grid p-4 ${card}`}>
            <Heading id="sup-how" first>
              How often
            </Heading>
            <SegmentedControl
              aria-labelledby="sup-how"
              value={frequency}
              onValueChange={(v) => {
                const next = v as Frequency
                setFrequency(next)
                setSelection({ kind: "preset", amount: presets[next][1] ?? 500 })
              }}
              className="w-full"
            >
              <SegmentedControlItem value="month">Monthly</SegmentedControlItem>
              <SegmentedControlItem value="once">One time</SegmentedControlItem>
            </SegmentedControl>
            <Heading>Amount</Heading>
            <SupportAmounts
              amounts={presets[frequency]}
              value={selection}
              onValueChange={setSelection}
              label="Amount"
              customLabel="Other amount"
              customPlaceholder="Any amount"
              periodText={frequency === "month" ? "a month" : "once"}
            />
            <Button variant="brand" size="lg" className="mt-3.5 w-full" disabled={!parsed.ok} onClick={fn()}>
              <Heart aria-hidden />
              <span className="truncate">
                {parsed.ok ? `Support with ${formatMinor(parsed.amount)}${period}` : "Choose an amount"}
              </span>
            </Button>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Payment opens on the payment provider's page. Cancel a monthly gift any time.
            </p>
          </section>

          <div className="grid min-w-0">
            <section aria-labelledby="sup-where" className="grid min-w-0">
              <Heading id="sup-where" first>
                Where the money goes
              </Heading>
              <div className={`p-3 ${card}`}>
                <SpendBreakdown items={spending} label="Where the money goes" format={percent} variant="rows" />
              </div>
            </section>
            <section aria-labelledby="sup-goal" className="grid min-w-0">
              <Heading id="sup-goal">Goal for December</Heading>
              <GoalMeter
                title="Android 16 tablet image"
                current={412}
                goal={600}
                format={euros}
                meta="48 supporters · 27 days left"
                reachedText="Goal reached"
              />
            </section>
            <section aria-labelledby="sup-help" className="grid min-w-0">
              <Heading id="sup-help">Other ways to help</Heading>
              <KeyValueList>
                {helps.map((h) => (
                  <KeyValueRow key={h.id} label={h.label} value={h.detail} />
                ))}
              </KeyValueList>
            </section>
          </div>
        </div>

        <section aria-labelledby="sup-story" className="grid min-w-0 gap-2.5">
          <h2 id="sup-story" className="text-title font-semibold tracking-tight">
            The story so far
          </h2>
          <ol className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(12.5rem,100%),1fr))] gap-2.5">
            {story.map((s) => (
              <li key={s.id} className={`grid content-start p-3 ${card}`}>
                <time className="text-label font-semibold text-brand tabular-nums">{s.when}</time>
                <p className="mt-1 min-w-0 text-sm leading-normal [overflow-wrap:anywhere]">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Support Popcan",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <SupportPage /> }

export const OneTime: Story = { render: () => <SupportPage initialFrequency="once" /> }
