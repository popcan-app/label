import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Clock, Power, Shield, Wand2 } from "lucide-react"
import { AchievementCard } from "./achievement-card"

const icons = { power: <Power />, clock: <Clock />, shield: <Shield />, wand: <Wand2 /> }

const meta = {
  title: "Components/Engagement/AchievementCard",
  component: AchievementCard,
  args: {
    name: "First boot",
    description: "Start your first device.",
    tier: "bronze",
    unlocked: true,
    icon: icons.power,
    points: 10,
    unlockedAt: Date.UTC(2026, 10, 18),
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof AchievementCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Tiers: Story = {
  render: (args) => (
    <div className="grid gap-2">
      <AchievementCard {...args} tier="bronze" name="Hands off" />
      <AchievementCard {...args} tier="silver" name="Pocket fleet" icon={icons.shield} points={25} />
      <AchievementCard {...args} tier="gold" name="Self-healing" icon={icons.wand} points={50} unlockedText="Today" />
      <AchievementCard {...args} tier="platinum" name="Secret keeper" icon={icons.clock} points={100} />
    </div>
  ),
}

export const Locked: Story = {
  args: {
    name: "Night owl",
    description: "Keep a device online for 30 days.",
    tier: "gold",
    unlocked: false,
    icon: icons.clock,
    points: 50,
    progress: { value: 16, max: 30 },
  },
}

export const LockedHidden: Story = {
  args: {
    name: "Night owl",
    description: "Keep a device online for 30 days.",
    tier: "gold",
    unlocked: false,
    points: 50,
  },
}

export const Secret: Story = {
  args: {
    name: "The real name stays hidden",
    description: "The real description stays hidden too.",
    tier: "platinum",
    unlocked: false,
    secret: true,
    icon: icons.clock,
    points: 100,
    progress: { value: 3, max: 5 },
  },
}

export const SecretWithHint: Story = {
  args: { ...Secret.args, hint: "Something happens after midnight." },
}

export const SecretEarned: Story = {
  args: {
    name: "Night shift",
    description: "Run a task between 3 and 4 am.",
    tier: "platinum",
    unlocked: true,
    secret: true,
    icon: icons.clock,
    points: 100,
    unlockedText: "Dec 2",
  },
}

export const JustUnlocked: Story = {
  args: { tier: "gold", icon: icons.wand, name: "Self-healing", unlockedText: "Today", highlight: "Just unlocked" },
}

export const NoDescriptionNoPoints: Story = { args: { description: undefined, points: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <div className="grid gap-2">
        <AchievementCard {...args} name={text.unbroken} description={`${text.long} ${text.unbroken}`} points={9999} />
        <AchievementCard
          {...args}
          unlocked={false}
          name={text.long}
          description={text.long}
          progress={{ value: 123_456, max: 999_999 }}
        />
        <AchievementCard {...args} unlocked={false} secret hint={`${text.long} ${text.unbroken}`} />
      </div>
    </Narrow>
  ),
}

export const ManyAndZero: Story = {
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-2">
      {many(12, (index) => (
        <AchievementCard
          key={index}
          {...args}
          name={`Achievement ${index + 1}`}
          tier={(["bronze", "silver", "gold"] as const)[index % 3] ?? "bronze"}
          unlocked={index % 2 === 0}
          secret={index % 4 === 3}
          progress={{ value: index, max: 12 }}
        />
      ))}
      <AchievementCard {...args} name="Zero progress" unlocked={false} progress={{ value: 0, max: 10 }} />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-2">
      <AchievementCard
        {...args}
        name="الإقلاع الأول"
        description="شغّل جهازك الأول."
        labels={{
          tiers: { bronze: "برونزي", silver: "فضي", gold: "ذهبي", platinum: "بلاتيني" },
          unlocked: "مفتوح",
          locked: "مقفل",
        }}
        locale="ar"
      />
      <AchievementCard
        {...args}
        name="بومة الليل"
        unlocked={false}
        progress={{ value: 16, max: 30 }}
        labels={{
          tiers: { bronze: "برونزي", silver: "فضي", gold: "ذهبي", platinum: "بلاتيني" },
          unlocked: "مفتوح",
          locked: "مقفل",
        }}
      />
      <AchievementCard
        {...args}
        unlocked={false}
        secret
        labels={{ secretName: "إنجاز سري", secret: "سري", secretDescription: "استمر لتكتشف." }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid gap-2">
        <AchievementCard {...args} tier="gold" />
        <AchievementCard {...args} tier="silver" unlocked={false} progress={{ value: 19, max: 25 }} />
        <AchievementCard {...args} tier="platinum" unlocked={false} secret />
      </div>
    </LookGrid>
  ),
}
