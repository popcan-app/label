import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { LevelSelect, type LevelOption } from "./level-select"

type Level = "allow" | "use" | "ask" | "deny"

const levels: LevelOption<Level>[] = [
  { value: "allow", label: "Allowed", tone: "ok" },
  { value: "use", label: "While in use", tone: "primary" },
  { value: "ask", label: "Ask every time", tone: "warn" },
  { value: "deny", label: "Not allowed", tone: "neutral" },
]

const meta = {
  title: "Components/Settings/LevelSelect",
  component: LevelSelect,
  args: { label: "Camera", value: "use", options: levels, onValueChange: fn() },
} satisfies Meta<typeof LevelSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EveryLevel: Story = {
  render: (args) => (
    <Row>
      {levels.map((level) => (
        <LevelSelect key={level.value} {...args} value={level.value} />
      ))}
    </Row>
  ),
}

export const NotSet: Story = { args: { value: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const NoOptions: Story = { args: { options: [], value: undefined } }

export const LongLabelNarrow: Story = {
  args: { options: [{ value: "long", label: text.long, tone: "agent" }], value: "long" },
  render: (args) => (
    <Narrow width={160}>
      <LevelSelect {...args} className="w-full" />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    label: "الكاميرا",
    value: "allow",
    placeholder: "غير محدد",
    options: [
      { value: "allow", label: "مسموح", tone: "ok" },
      { value: "deny", label: "غير مسموح", tone: "neutral" },
    ],
  },
  render: (args) => (
    <div dir="rtl">
      <LevelSelect {...args} />
    </div>
  ),
}

function ChoosingDemo() {
  const [level, setLevel] = useState<Level>("ask")
  return <LevelSelect label="Location" value={level} options={levels} onValueChange={setLevel} />
}

export const Interactive: Story = { render: () => <ChoosingDemo /> }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LevelSelect {...args} />
    </LookGrid>
  ),
}
