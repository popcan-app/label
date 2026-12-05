import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { CallList, type CallEntry } from "./call-list"
import { VoicemailPlayer } from "./voicemail-player"

const homeLine = <Tag size="sm">Home SIP</Tag>
const usLine = <Tag size="sm">US number</Tag>

const voicemail = (
  <VoicemailPlayer
    label="Voicemail from Unknown caller"
    durationSeconds={52}
    peaks={[0.2, 0.5, 0.9, 0.4, 0.7, 0.3, 0.8, 0.6, 0.2, 0.5]}
    onPlayingChange={fn()}
    transcript="Hi, this is the clinic calling to confirm your appointment on Friday at ten."
  />
)

const calls: CallEntry[] = [
  {
    id: "c1",
    name: "Unknown caller",
    number: "+1 555 0193",
    direction: "incoming",
    time: "14:40",
    durationSeconds: 52,
    line: homeLine,
    voicemail,
    note: "Agent answered and took a message",
  },
  { id: "c2", name: "Mira Okafor", number: "+1 555 0142", direction: "missed", time: "13:58", line: usLine },
  {
    id: "c3",
    name: "Parcelo Courier",
    number: "+1 555 0177",
    direction: "incoming",
    time: "12:31",
    durationSeconds: 72,
    note: "Agent answered: parcel goes to locker 14",
  },
  {
    id: "c4",
    name: "Café Example",
    number: "+1 555 0199",
    direction: "outgoing",
    time: "Yesterday",
    durationSeconds: 48,
  },
  { id: "c5", name: "+1 555 0188", number: "+1 555 0188", direction: "blocked", time: "10:02" },
]

const meta = {
  title: "Components/Comms/CallList",
  component: CallList,
  args: { label: "Recent calls", calls, onCallBack: fn() },
  decorators: [(Story) => <div className="w-md max-w-full rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof CallList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoCallBack: Story = { args: { onCallBack: undefined } }

export const PlainNotes: Story = { args: { noteVariant: "line", showAvatars: false } }

export const Contacts: Story = {
  args: {
    onCallBack: undefined,
    onSelect: fn(),
    calls: [
      {
        id: "k1",
        name: "Parcelo Courier",
        direction: "incoming",
        time: "14:31",
        durationSeconds: 72,
        device: "Daily phone",
        note: "Screened by the built-in agent: courier will leave the parcel in locker 14.",
      },
      { id: "k2", name: "Mira Okafor", direction: "missed", time: "13:58", device: "Pixel-ish 6.1″" },
      { id: "k3", name: "", number: "+1 555 0188", direction: "blocked", time: "10:02", device: "Daily phone" },
    ],
  },
}

export const WithoutAvatars: Story = { args: { showAvatars: false } }

export const Paging: Story = { args: { hasMore: true, onLoadMore: fn(), summary: "5 of 240" } }

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = { args: { state: "error", error: "The SIP endpoint did not answer.", onRetry: fn() } }

export const Empty: Story = { args: { calls: [], emptyDescription: "Calls on your lines show up here." } }

export const Many: Story = {
  args: {
    maxItems: 40,
    hasMore: true,
    onLoadMore: fn(),
    calls: many(300, (i) => ({
      id: `m${i}`,
      name: `Caller ${i + 1}`,
      number: `+1 555 01${String(i % 100).padStart(2, "0")}`,
      direction: (["incoming", "outgoing", "missed"] as const)[i % 3] ?? "incoming",
      time: "Mon",
      durationSeconds: i * 7,
    })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <CallList
        {...args}
        calls={[
          { id: "l", name: text.long, number: text.unbroken, direction: "missed", time: "Yesterday", note: text.long },
          { id: "u", name: text.unbroken, direction: "outgoing", time: "Mon", durationSeconds: 4000 },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CallList
        {...args}
        directionLabels={{ incoming: "واردة", missed: "فائتة", outgoing: "صادرة", blocked: "محظورة" }}
        calls={[
          { id: "r1", name: "ليلى حداد", number: "+1 555 0142", direction: "missed", time: "13:58" },
          { id: "r2", name: "مقهى", number: "+1 555 0199", direction: "outgoing", time: "أمس", durationSeconds: 48 },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CallList {...args} calls={calls.slice(1)} />
    </LookGrid>
  ),
}
