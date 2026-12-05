import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { PasskeyList, type PasskeyItem } from "./passkey-list"

const now = Date.UTC(2026, 11, 4, 14, 30)
const hour = 3_600_000

const passkeys: PasskeyItem[] = [
  { id: "p1", name: "MacBook Touch ID", createdAt: Date.UTC(2026, 10, 2), lastUsedAt: now - hour / 4, current: true },
  {
    id: "p2",
    name: "Phone passkey",
    createdAt: Date.UTC(2026, 10, 2),
    lastUsedAt: now - 26 * hour,
    icon: <Smartphone />,
  },
  { id: "p3", name: "Security key", createdAt: Date.UTC(2026, 8, 14), lastUsedAt: null },
]

const meta = {
  title: "Components/Settings/PasskeyList",
  component: PasskeyList,
  args: { passkeys, now, onRemove: fn(), onAdd: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof PasskeyList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OnlyOne: Story = { args: { passkeys: passkeys.slice(0, 1) } }

export const Removing: Story = { args: { removingId: "p2" } }

export const Adding: Story = { args: { adding: true } }

export const Loading: Story = { args: { loading: true } }

export const LoadFailed: Story = { args: { error: "The server did not answer.", onRetry: fn() } }

export const Empty: Story = { args: { passkeys: [] } }

export const ManyItems: Story = {
  args: {
    passkeys: many(80, (index) => ({ id: `k${index}`, name: `Key ${index + 1}`, createdAt: now - index * 24 * hour })),
    maxItems: 20,
  },
}

export const OtherTimeZone: Story = { args: { day: { locale: "en-GB", timeZone: "Asia/Tokyo" } } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <PasskeyList
        {...args}
        passkeys={[
          { id: "a", name: text.unbroken, createdAt: now, current: true },
          { id: "b", name: text.long, createdAt: now },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PasskeyList
        {...args}
        passkeys={[{ id: "a", name: "مفتاح الهاتف", createdAt: now, lastUsedAt: now }, ...passkeys.slice(1, 2)]}
        text={{ remove: "إزالة", add: "إضافة مفتاح" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PasskeyList {...args} passkeys={passkeys.slice(0, 2)} />
    </LookGrid>
  ),
}
