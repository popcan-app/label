import { LookGrid, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, Power } from "lucide-react"
import { Button, IconButton } from "./button"
import { Tooltip } from "./tooltip"

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  args: {
    content: "Take snapshot",
    children: (
      <IconButton label="Take snapshot" title="">
        <Camera aria-hidden />
      </IconButton>
    ),
  },
  argTypes: { side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] } },
  parameters: { docs: { story: { inline: false, height: "160px" } } },
  decorators: [(Story) => <div className="grid min-h-32 place-items-center">{Story()}</div>],
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const WithShortcut: Story = { args: { defaultOpen: true, content: "Command palette", shortcut: "⌘K" } }

export const LongText: Story = { args: { defaultOpen: true, content: `${text.long} ${text.unbroken}` } }

export const Sides: Story = {
  render: () => (
    <Row>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side} content={side} side={side} defaultOpen>
          <Button>{side}</Button>
        </Tooltip>
      ))}
    </Row>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Tooltip content="إيقاف التشغيل" defaultOpen>
        <IconButton label="إيقاف التشغيل" title="">
          <Power aria-hidden />
        </IconButton>
      </Tooltip>
    </div>
  ),
}

export const AllLooks: Story = {
  parameters: { docs: { story: { height: "520px" } } },
  render: (args) => (
    <LookGrid>
      <div className="grid min-h-16 place-items-center">
        <Tooltip {...args} defaultOpen />
      </div>
    </LookGrid>
  ),
}
