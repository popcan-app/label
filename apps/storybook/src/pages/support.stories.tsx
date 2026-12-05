import {
  Button,
  GoalMeter,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsRow,
  SpendBreakdown,
  SupportAmounts,
  formatMinor,
  selectionAmount,
  type SpendItem,
  type SupportSelection,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bug, Heart, Share2, Star } from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Frequency = "month" | "once"

const presets: Record<Frequency, readonly number[]> = {
  month: [300, 500, 1000, 2500],
  once: [500, 1500, 3000, 10_000],
}

const spending: SpendItem[] = [
  { id: "devices", label: "Test devices and SIMs", value: 380, tone: "primary" },
  { id: "servers", label: "Build and image servers", value: 270, tone: "agent" },
  { id: "domains", label: "Domains and email", value: 90, tone: "ok" },
  { id: "time", label: "Time for new features", value: 260, tone: "brand" },
]

const helps = [
  { id: "star", label: "Star the project", detail: "Takes a second", icon: <Star /> },
  { id: "tell", label: "Tell a friend", detail: "Share popcan.app", icon: <Share2 /> },
  { id: "bug", label: "Report a bug", detail: "Inbox → Support", icon: <Bug /> },
]

const story = [
  { id: "s1", when: "Nov 2025", text: "A weekend hack to read loyalty cards from an emulator." },
  { id: "s2", when: "Mar 2026", text: "First real device image; agents get eyes and hands through MCP." },
  { id: "s3", when: "Sep 2026", text: "Skills in TypeScript, backups and the built-in agent." },
  { id: "s4", when: "Dec 2026", text: "Molo becomes Popcan, with a redesigned app." },
]

const euros = (value: number) => formatMinor(value * 100)

function CanArt() {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden
      className="size-28 shrink-0 text-brand"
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

function Heading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-sm font-semibold">
      {children}
    </h2>
  )
}

const card = "min-w-0 rounded-xl bg-surface p-4 shadow-card inset-ring inset-ring-border/70"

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
      <div className="mx-auto grid max-w-4xl min-w-0 gap-6 p-5">
        <section aria-labelledby="sup-title" className="flex min-w-0 flex-wrap items-center gap-5">
          <CanArt />
          <div className="grid min-w-0 flex-1 basis-72 gap-1.5">
            <h2 id="sup-title" className="text-2xl font-semibold tracking-tight">
              Keep the can popping
            </h2>
            <p className="text-sm text-muted-foreground">
              Popcan is independent. No ads, no tracking, no investors. Your support pays for test devices, build
              servers and the time to make new device images.
            </p>
          </div>
        </section>

        <div className="grid min-w-0 items-start gap-6 md:grid-cols-2">
          <section aria-labelledby="sup-how" className={`grid gap-3 ${card}`}>
            <Heading id="sup-how">How often</Heading>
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
            <Button variant="brand" size="lg" className="mt-1 w-full" disabled={!parsed.ok} onClick={fn()}>
              <Heart aria-hidden />
              <span className="truncate">
                {parsed.ok ? `Support with ${formatMinor(parsed.amount)}${period}` : "Choose an amount"}
              </span>
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Payment opens on the payment provider's page. Cancel a monthly gift any time.
            </p>
          </section>

          <div className="grid min-w-0 gap-5">
            <section aria-labelledby="sup-where" className="grid min-w-0 gap-2">
              <Heading id="sup-where">Where the money goes</Heading>
              <div className={card}>
                <SpendBreakdown items={spending} label="Where the money goes" format={euros} totalLabel="Last month" />
              </div>
            </section>
            <section aria-labelledby="sup-goal" className="grid min-w-0 gap-2">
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
            <SettingsGroup title="Other ways to help">
              {helps.map((h) => (
                <SettingsRow key={h.id} icon={h.icon} label={h.label}>
                  <span className="text-xs text-muted-foreground">{h.detail}</span>
                </SettingsRow>
              ))}
            </SettingsGroup>
          </div>
        </div>

        <section aria-labelledby="sup-story" className="grid min-w-0 gap-3">
          <h2 id="sup-story" className="text-lg font-semibold tracking-tight">
            The story so far
          </h2>
          <ol className="grid min-w-0 gap-0 border-s-2 border-border ps-4">
            {story.map((s) => (
              <li key={s.id} className="relative grid min-w-0 gap-0.5 pb-4 last:pb-0">
                <span aria-hidden className="absolute -start-5.5 top-1.5 size-2.5 rounded-full bg-brand" />
                <time className="text-xs font-semibold text-muted-foreground tabular-nums">{s.when}</time>
                <p className="min-w-0 text-sm [overflow-wrap:anywhere]">{s.text}</p>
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
