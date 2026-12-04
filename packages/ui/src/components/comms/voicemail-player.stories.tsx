import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { VoicemailPlayer } from "./voicemail-player"

const peaks = Array.from({ length: 120 }, (_, i) => Math.abs(Math.sin(i / 5)) * 0.7 + ((i * 37) % 11) / 30)

const meta = {
  title: "Components/Comms/VoicemailPlayer",
  component: VoicemailPlayer,
  args: {
    label: "Voicemail from Unknown caller",
    durationSeconds: 52,
    peaks,
    onPlayingChange: fn(),
    transcript: "Hi, this is the clinic calling to confirm your appointment on Friday at ten. Please call us back.",
  },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof VoicemailPlayer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Playing: Story = { args: { playing: true, positionSeconds: 19 } }

export const Paused: Story = { args: { playing: false, positionSeconds: 31 } }

export const Loading: Story = { args: { loading: true } }

export const Disabled: Story = { args: { disabled: true } }

export const NoTranscript: Story = { args: { transcript: undefined } }

export const NoWaveform: Story = { args: { peaks: [] } }

export const Long: Story = { args: { durationSeconds: 4000, positionSeconds: 3700 } }

function PlayerDemo() {
  const [playing, setPlaying] = useState(false)
  return (
    <VoicemailPlayer
      label="Voicemail from Mira Okafor"
      durationSeconds={18}
      positionSeconds={playing ? 6 : 0}
      peaks={peaks}
      playing={playing}
      onPlayingChange={setPlaying}
    />
  )
}

export const Interactive: Story = { render: () => <PlayerDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <VoicemailPlayer {...args} transcript={`${text.long} ${text.unbroken}`} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <VoicemailPlayer {...args} transcriptLabel="النص" transcript="مرحبا، هذه العيادة. يرجى معاودة الاتصال." />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <VoicemailPlayer {...args} positionSeconds={20} />
    </LookGrid>
  ),
}
