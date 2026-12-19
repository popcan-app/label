import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { StorageBar } from "./storage-bar"

const GB = 1024 ** 3
const MB = 1024 ** 2

const meta = {
  title: "Components/StorageBar",
  component: StorageBar,
  args: {
    label: "Disk of the server",
    total: 64 * GB,
    segments: [
      { id: "phone", label: "This phone", bytes: 6.2 * GB, detail: "Apps, photos and what apps keep" },
      { id: "images", label: "Popcan images", bytes: 3.1 * GB, detail: "Phone 2.9 GB · Server 140 MB" },
      { id: "popcan", label: "Popcan data", bytes: 420 * MB, detail: "Database, backups, recordings" },
      { id: "system", label: "System and other", bytes: 9.4 * GB, tone: "muted" },
    ],
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof StorageBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <StorageBar {...args} />
    </LookGrid>
  ),
}

export const Loading: Story = { args: { loading: true } }

export const NoSegments: Story = { args: { segments: [] } }

export const NothingKnown: Story = { args: { segments: [], total: 0 } }

export const OneSegment: Story = {
  args: { segments: [{ id: "phone", label: "This phone", bytes: 22 * MB }] },
}

export const TinySegments: Story = {
  args: {
    total: 2048 * GB,
    segments: [
      { id: "phone", label: "This phone", bytes: 22 * MB },
      { id: "popcan", label: "Popcan data", bytes: 3 * MB },
      { id: "images", label: "Popcan images", bytes: 2.9 * GB },
      { id: "system", label: "System and other", bytes: 1500 * GB, tone: "muted" },
    ],
  },
}

export const OverTotal: Story = {
  args: {
    total: 8 * GB,
    segments: [
      { id: "phone", label: "This phone", bytes: 6 * GB },
      { id: "images", label: "Popcan images", bytes: 4 * GB },
    ],
  },
}

export const ManySegments: Story = {
  args: {
    segments: many(9, (index) => ({ id: `part-${index}`, label: `Part ${index + 1}`, bytes: (index + 1) * GB })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <StorageBar
        {...args}
        segments={[
          { id: "long", label: text.long, bytes: 4 * GB, detail: text.long },
          { id: "unbroken", label: text.unbroken, bytes: 2 * GB, detail: text.unbroken },
          { id: "short", label: text.short, bytes: GB },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StorageBar
        {...args}
        label="القرص"
        freeLabel="متاح"
        segments={[
          { id: "phone", label: "هذا الهاتف", bytes: 6 * GB },
          { id: "images", label: "صور Popcan", bytes: 3 * GB },
          { id: "system", label: "النظام", bytes: 9 * GB, tone: "muted" },
        ]}
      />
    </div>
  ),
}
