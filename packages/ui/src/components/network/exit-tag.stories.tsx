import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Globe, Lock, Server, ShieldOff } from "lucide-react"
import { ExitTag } from "./exit-tag"

const globe = <Globe />
const lock = <Lock />
const server = <Server />
const blocked = <ShieldOff />

const meta = {
  title: "Components/Network/ExitTag",
  component: ExitTag,
  args: { label: "Direct", icon: globe, tone: "ok" },
} satisfies Meta<typeof ExitTag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Exits: Story = {
  render: () => (
    <Row>
      <ExitTag label="Direct" icon={globe} tone="ok" />
      <ExitTag label="Private VPN · Amsterdam" icon={lock} tone="primary" />
      <ExitTag label="Through the server" icon={server} tone="agent" />
      <ExitTag label="Blocked" icon={blocked} tone="danger" />
      <ExitTag label="Unknown exit" />
    </Row>
  ),
}

export const NoIcon: Story = { args: { icon: undefined, tone: "neutral" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={160}>
      <ExitTag {...args} label={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ExitTag {...args} label="مباشر" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ExitTag {...args} />
    </LookGrid>
  ),
}
