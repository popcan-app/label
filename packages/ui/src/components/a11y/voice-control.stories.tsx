import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { VoiceControl } from "./voice-control"

const meta = {
  title: "Components/Accessibility/VoiceControl",
  component: VoiceControl,
  args: {
    mode: "pushToTalk",
    state: "idle",
    shortcut: "Control+Space",
    onStart: fn(),
    onEnd: fn(),
    onStop: fn(),
    onModeChange: fn(),
  },
} satisfies Meta<typeof VoiceControl>

export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {}

export const Listening: Story = { args: { state: "listening", level: 0.7, transcript: "reply to Mia that I am" } }

export const Thinking: Story = { args: { state: "thinking", transcript: "reply to Mia that I am late" } }

export const Speaking: Story = { args: { mode: "conversation", state: "speaking" } }

export const Conversation: Story = { args: { mode: "conversation" } }

export const Failed: Story = { args: { state: "error", error: "The speech server does not answer" } }

export const Disabled: Story = { args: { disabled: true } }

export const WithoutModeSwitch: Story = { args: { onModeChange: undefined } }

export const Narrowed: Story = {
  render: (args) => (
    <Narrow width={260}>
      <VoiceControl {...args} state="listening" level={0.4} transcript={text.unbroken} />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <VoiceControl {...args} state="listening" level={0.5} transcript="tap send" />
    </LookGrid>
  ),
}
