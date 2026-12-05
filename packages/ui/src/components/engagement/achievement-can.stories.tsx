import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AchievementCan } from "./achievement-can"

function CanPlaceholder() {
  return (
    <svg viewBox="0 0 40 64" aria-hidden className="h-28 w-auto">
      <rect x="4" y="6" width="32" height="54" rx="6" className="fill-paper/80" />
      <rect x="8" y="2" width="24" height="6" rx="3" className="fill-paper/60" />
      <rect x="4" y="22" width="32" height="18" className="fill-foreground/15" />
    </svg>
  )
}

const meta = {
  title: "Components/Engagement/AchievementCan",
  component: AchievementCan,
  args: {
    can: <CanPlaceholder />,
    name: "First boot",
    description: "Start your first device.",
    tier: "gold",
    state: "earned",
    points: 50,
    earnedText: "Nov 18, 2026",
  },
  decorators: [(Story) => <div className="max-w-56">{Story()}</div>],
} satisfies Meta<typeof AchievementCan>

export default meta
type Story = StoryObj<typeof meta>

export const Earned: Story = {}

export const Tiers: Story = {
  decorators: [(Story) => <div className="max-w-none">{Story()}</div>],
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(12rem,100%),1fr))] gap-2">
      <AchievementCan {...args} tier="bronze" name="Hands off" points={10} />
      <AchievementCan {...args} tier="silver" name="Pocket fleet" points={25} />
      <AchievementCan {...args} tier="gold" name="Self-healing" points={50} />
      <AchievementCan {...args} tier="platinum" name="Secret keeper" points={100} />
    </div>
  ),
}

export const Locked: Story = {
  args: {
    state: "locked",
    name: "Night owl",
    description: "Keep a device online for 30 days.",
    progress: { value: 16, max: 30 },
  },
}

export const LockedWithoutProgress: Story = {
  args: { state: "locked", progress: undefined },
}

export const Secret: Story = {
  args: { state: "secret", name: "The real name stays hidden" },
}

export const SecretWithHint: Story = {
  args: { state: "secret", name: "The real name stays hidden", hint: "Something happens after midnight." },
}

export const EmptySlot: Story = {
  args: { can: undefined, description: undefined, points: undefined, earnedText: undefined },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <div className="grid gap-2">
        <AchievementCan
          {...args}
          name={text.unbroken}
          description={`${text.long} ${text.unbroken}`}
          points={99999}
          earnedText={text.long}
        />
        <AchievementCan
          {...args}
          state="locked"
          name={text.long}
          description={text.long}
          progress={{ value: 123_456, max: 999_999 }}
        />
      </div>
    </Narrow>
  ),
}

export const ManyAndZero: Story = {
  decorators: [(Story) => <div className="max-w-none">{Story()}</div>],
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(12rem,100%),1fr))] gap-2">
      {many(9, (index) => (
        <AchievementCan
          key={index}
          {...args}
          name={`Achievement ${index + 1}`}
          tier={(["bronze", "silver", "gold"] as const)[index % 3] ?? "bronze"}
          state={(["earned", "locked", "secret"] as const)[index % 3] ?? "earned"}
          progress={{ value: index, max: 9 }}
        />
      ))}
      <AchievementCan {...args} name="Zero progress" state="locked" progress={{ value: 0, max: 10 }} />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-2">
      <AchievementCan
        {...args}
        name="الإقلاع الأول"
        description="شغّل جهازك الأول."
        earnedText="١٨ نوفمبر"
        labels={{ tiers: { bronze: "برونزي", silver: "فضي", gold: "ذهبي", platinum: "بلاتيني" }, earned: "مكتسب" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid gap-2">
        <AchievementCan {...args} />
        <AchievementCan {...args} state="locked" progress={{ value: 19, max: 25 }} />
      </div>
    </LookGrid>
  ),
}
