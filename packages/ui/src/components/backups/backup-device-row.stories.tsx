import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone, Tablet } from "lucide-react"
import { fn } from "storybook/test"
import { BackupDeviceRow } from "./backup-device-row"
import type { BackupAttempt } from "./strip"

const today = 20_426

function history(seed: number): BackupAttempt[] {
  return Array.from({ length: 30 }, (_, index): BackupAttempt | null => {
    const k = (index * 7 + seed * 3) % 11
    const day = today - 29 + index
    if (index === 29 || k > 1) return { day, status: "ok", weekly: index % 7 === 2 }
    if (seed === 6 && index < 8) return null
    return { day, status: "failed" }
  }).filter((attempt): attempt is BackupAttempt => attempt !== null)
}

const tabletIcon = <Tablet />

const meta = {
  title: "Components/Backups/BackupDeviceRow",
  component: BackupDeviceRow,
  args: {
    name: "Pixel-ish 6.1″",
    icon: <Smartphone />,
    count: "6 backups",
    attempts: history(5),
    today,
    onSelect: fn(),
  },
  decorators: [(Story) => <div className="w-[40rem] max-w-full">{Story()}</div>],
} satisfies Meta<typeof BackupDeviceRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = { args: { selected: true } }

export const List: Story = {
  render: (args) => (
    <div className="grid gap-1.5">
      <BackupDeviceRow {...args} selected />
      <BackupDeviceRow {...args} name="Tablet 11″" icon={tabletIcon} count="2 backups" attempts={history(6)} />
      <BackupDeviceRow {...args} name="Daily" count="3 backups" attempts={history(5)} />
    </div>
  ),
}

export const NoBackups: Story = { args: { attempts: [], count: "No backups" } }

export const NoIcon: Story = { args: { icon: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const LongName: Story = {
  render: (args) => (
    <Narrow width={320}>
      <BackupDeviceRow {...args} name={`${text.long} ${text.unbroken}`} count={text.long} />
    </Narrow>
  ),
}

export const Many: Story = {
  render: (args) => (
    <div className="grid max-h-96 gap-1.5 overflow-y-auto">
      {many(12, (i) => (
        <BackupDeviceRow key={i} {...args} name={`Device ${i + 1}`} attempts={history(i)} selected={i === 0} />
      ))}
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <BackupDeviceRow {...args} name="الهاتف اليومي" count="٦ نسخ" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <BackupDeviceRow {...args} selected />
    </LookGrid>
  ),
}
