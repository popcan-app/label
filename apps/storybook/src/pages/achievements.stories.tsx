import {
  AchievementCard,
  LevelCard,
  SegmentedControl,
  SegmentedControlItem,
  Tag,
  type AchievementTier,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bot,
  Clock,
  Code,
  Database,
  GitBranch,
  Medal,
  Moon,
  Power,
  ShieldCheck,
  Smartphone,
  Star,
  WandSparkles,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { PageShell } from "./page-shell"

const categories = ["All", "Devices", "Agents", "Skills", "Data", "Secret"] as const
type Category = (typeof categories)[number]

interface Achievement {
  id: string
  category: Exclude<Category, "All">
  name: string
  description: string
  icon: ReactNode
  tier: AchievementTier
  points: number
  when?: string
  have?: number
  goal?: number
  fresh?: boolean
  secret?: boolean
  hint?: string
}

const achievements: Achievement[] = [
  {
    id: "a1",
    category: "Devices",
    name: "First boot",
    description: "Start your first device.",
    icon: <Power />,
    tier: "bronze",
    points: 10,
    when: "Nov 18",
  },
  {
    id: "a2",
    category: "Devices",
    name: "Pocket fleet",
    description: "Run three devices at once.",
    icon: <Smartphone />,
    tier: "silver",
    points: 25,
    when: "Nov 26",
  },
  {
    id: "a3",
    category: "Devices",
    name: "Night owl",
    description: "Keep a device online for 30 days.",
    icon: <Clock />,
    tier: "gold",
    points: 50,
    have: 16,
    goal: 30,
  },
  {
    id: "a4",
    category: "Agents",
    name: "Hands off",
    description: "Let an agent finish a run without help.",
    icon: <Bot />,
    tier: "bronze",
    points: 10,
    when: "Nov 20",
  },
  {
    id: "a5",
    category: "Agents",
    name: "Gatekeeper",
    description: "Answer 25 approval requests.",
    icon: <ShieldCheck />,
    tier: "silver",
    points: 25,
    have: 19,
    goal: 25,
  },
  {
    id: "a6",
    category: "Agents",
    name: "Budget hawk",
    description: "Stay under your AI budget for a whole month.",
    icon: <Medal />,
    tier: "gold",
    points: 50,
    have: 4,
    goal: 30,
  },
  {
    id: "a7",
    category: "Skills",
    name: "Hello, script",
    description: "Write and run your first skill.",
    icon: <Code />,
    tier: "bronze",
    points: 10,
    when: "Nov 28",
  },
  {
    id: "a8",
    category: "Skills",
    name: "Self-healing",
    description: "An agent fixes a broken skill using its artifacts.",
    icon: <WandSparkles />,
    tier: "gold",
    points: 50,
    when: "Today",
    fresh: true,
  },
  {
    id: "a9",
    category: "Skills",
    name: "Librarian",
    description: "Keep 20 skills in git.",
    icon: <GitBranch />,
    tier: "silver",
    points: 25,
    have: 11,
    goal: 20,
  },
  {
    id: "a10",
    category: "Data",
    name: "Archaeologist",
    description: "Open a database from every app on a device.",
    icon: <Database />,
    tier: "silver",
    points: 25,
    have: 5,
    goal: 9,
  },
  {
    id: "a11",
    category: "Secret",
    name: "Night shift",
    description: "Let a task finish between 3 and 4 am.",
    icon: <Moon />,
    tier: "gold",
    points: 50,
    when: "Dec 1",
    secret: true,
  },
  {
    id: "a12",
    category: "Secret",
    name: "Full house",
    description: "Fill every launcher page on a device.",
    icon: <Star />,
    tier: "platinum",
    points: 100,
    have: 2,
    goal: 5,
    secret: true,
    hint: "Keep using Popcan to find out.",
  },
]

function Card({ achievement: a }: { achievement: Achievement }) {
  const unlocked = a.when !== undefined
  return (
    <AchievementCard
      name={a.name}
      description={a.description}
      tier={a.tier}
      unlocked={unlocked}
      secret={a.secret}
      hint={a.hint}
      icon={a.icon}
      points={a.points}
      unlockedText={a.when}
      progress={a.have !== undefined && a.goal ? { value: a.have, max: a.goal } : undefined}
    />
  )
}

function CategoryTabs({ value, onValueChange }: { value: Category; onValueChange: (next: Category) => void }) {
  return (
    <SegmentedControl aria-label="Category" value={value} onValueChange={(v) => onValueChange(v as Category)}>
      {categories.map((c) => (
        <SegmentedControlItem key={c} value={c}>
          {c}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

function AchievementsPage({ initialCategory = "All" }: { initialCategory?: Category }) {
  const [category, setCategory] = useState<Category>(initialCategory)
  const tabs = useMemo(() => <CategoryTabs value={category} onValueChange={setCategory} />, [category])
  const earned = achievements.filter((a) => a.when !== undefined)
  const points = earned.reduce((n, a) => n + a.points, 0)
  const max = achievements.reduce((n, a) => n + a.points, 0)
  const shown = achievements.filter((a) => category === "All" || a.category === category)
  const fresh = achievements.filter((a) => a.fresh)
  return (
    <PageShell section="achievements" title="Achievements" subtitle={`${points} of ${max} points`} tabs={tabs}>
      <div className="grid min-w-0 gap-4 px-4.5 py-4">
        <LevelCard
          level={4}
          title="Tinkerer"
          points={points}
          nextLevelPoints={max}
          description="6 of 12 earned · 275 points to the next level. Points come from what you do with your devices; nothing here is for sale."
        >
          {fresh.map((a) => (
            <div key={a.id} className="grid w-80 max-w-full min-w-0 justify-items-start gap-1.5">
              <div className="w-full min-w-0">
                <Card achievement={a} />
              </div>
              <Tag tone="agent">Just unlocked</Tag>
            </div>
          ))}
        </LevelCard>
        <ul className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(17.5rem,100%),1fr))] gap-2.5">
          {shown.map((a) => (
            <li key={a.id} className="min-w-0">
              <Card achievement={a} />
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Achievements",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <AchievementsPage /> }

export const Skills: Story = { render: () => <AchievementsPage initialCategory="Skills" /> }

export const Secret: Story = { render: () => <AchievementsPage initialCategory="Secret" /> }
