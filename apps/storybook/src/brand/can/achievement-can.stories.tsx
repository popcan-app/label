import { Can, FLAVOURS, ICONS, paintPattern, type PatternId } from "@popcan/can"
import { AchievementCan, type AchievementCanState, type AchievementTier } from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo, useState } from "react"

function paintSample(id: PatternId): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext("2d")
  const flavour = FLAVOURS.find((f) => f.id === id)
  if (ctx && flavour) paintPattern(ctx, canvas.width, canvas.height, flavour)
  return canvas
}

interface Sample {
  name: string
  description: string
  tier: AchievementTier
  state: AchievementCanState
  pattern: PatternId
  icon: keyof typeof ICONS
  points: number
  earnedText?: string
  progress?: { value: number; max: number }
}

const samples: Sample[] = [
  {
    name: "First boot",
    description: "Start your first device.",
    tier: "bronze",
    state: "earned",
    pattern: "ember",
    icon: "spark",
    points: 10,
    earnedText: "Nov 18, 2026",
  },
  {
    name: "Night owl",
    description: "Keep a device online for 30 days.",
    tier: "gold",
    state: "locked",
    pattern: "midnight",
    icon: "bolt",
    points: 50,
    progress: { value: 16, max: 30 },
  },
  {
    name: "Tidal",
    description: "Restore a backup to a fresh device.",
    tier: "platinum",
    state: "earned",
    pattern: "tidal",
    icon: "drop",
    points: 100,
    earnedText: "Today",
  },
]

function SampleCard({ sample, spin }: { sample: Sample; spin: boolean }) {
  const [texture] = useState(() => paintSample(sample.pattern))
  const flavour = FLAVOURS.find((f) => f.id === sample.pattern)
  const can = useMemo(
    () => (
      <Can
        label={`${sample.name} can`}
        canTexture={texture}
        colors={{ base: flavour?.pal.base ?? "#E8442E", ink: flavour?.pal.ink, tab: "metal" }}
        tabIcon={ICONS[sample.icon]}
        size={140}
        spin={spin}
      />
    ),
    [flavour, sample, spin, texture],
  )
  return (
    <AchievementCan
      name={sample.name}
      description={sample.description}
      tier={sample.tier}
      state={sample.state}
      points={sample.points}
      earnedText={sample.earnedText}
      progress={sample.progress}
      can={can}
    />
  )
}

function Gallery({ spin }: { spin: boolean }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(13rem,100%),1fr))] gap-3 p-6">
      {samples.map((sample) => (
        <SampleCard key={sample.name} sample={sample} spin={spin} />
      ))}
      <AchievementCan name="Hidden" tier="gold" state="secret" points={75} />
    </div>
  )
}

const meta = {
  title: "Brand/Achievement can",
  component: Gallery,
  args: { spin: false },
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof Gallery>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SlowTurn: Story = { args: { spin: true } }
