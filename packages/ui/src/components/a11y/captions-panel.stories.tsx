import { LookGrid, many, Narrow, sampleCaptions, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { CaptionsPanel } from "./captions-panel"

const meta = {
  title: "Components/Accessibility/CaptionsPanel",
  component: CaptionsPanel,
  args: { lines: sampleCaptions, partial: "Oh, and bring the" },
  decorators: [(Story) => <div className="h-80 max-w-md">{Story()}</div>],
} satisfies Meta<typeof CaptionsPanel>

export default meta
type Story = StoryObj<typeof meta>

const clear = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Clear
  </Button>
)

export const Live: Story = {}

export const WithActionAndUsage: Story = {
  args: { action: clear, footer: "12 minutes of speech today · speech.home.example" },
}

export const Paused: Story = { args: { status: "paused", partial: undefined } }

export const Off: Story = { args: { status: "off", lines: [], partial: undefined } }

export const Empty: Story = { args: { lines: [], partial: undefined } }

export const LongHistory: Story = {
  args: {
    lines: many(60, (index) => ({ id: `l-${index}`, time: "18:04", source: "Phone", text: `Line ${index + 1}` })),
  },
}

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={260}>
      <CaptionsPanel
        {...args}
        lines={[
          { id: "a", source: text.unbroken, text: text.long },
          { id: "b", text: text.unbroken },
        ]}
      />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CaptionsPanel {...args} />
    </LookGrid>
  ),
}
