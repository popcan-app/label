import { LookGrid, Narrow, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronRight } from "lucide-react"
import { fn } from "storybook/test"
import { TextButton } from "./text-button"

const meta = {
  title: "Components/TextButton",
  component: TextButton,
  args: { children: "Apps data", onClick: fn() },
} satisfies Meta<typeof TextButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InSentence: Story = {
  render: (args) => (
    <p className="max-w-80 text-xs text-muted-foreground">
      Its databases are in <TextButton {...args} />. Clearing data signs you out of the app.
    </p>
  ),
}

export const Tones: Story = {
  render: () => (
    <Row>
      <TextButton onClick={fn()}>Apps data</TextButton>
      <TextButton tone="agent" onClick={fn()}>
        Open Inbox
        <ChevronRight aria-hidden />
      </TextButton>
      <TextButton tone="inherit" onClick={fn()}>
        run-2041
      </TextButton>
    </Row>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: () => (
    <Narrow>
      <TextButton truncate title="A very long link label that never fits in one narrow line" onClick={fn()}>
        A very long link label that never fits in one narrow line
      </TextButton>
      <TextButton truncate onClick={fn()}>
        run-0f3c9a7e1b2d4c6e8f0a1b2c3d4e5f60
      </TextButton>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <TextButton tone="agent" onClick={fn()}>
        فتح البريد
        <ChevronRight aria-hidden />
      </TextButton>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        <TextButton onClick={fn()}>Apps data</TextButton>
        <TextButton tone="agent" onClick={fn()}>
          Open Inbox
        </TextButton>
      </Row>
    </LookGrid>
  ),
}
