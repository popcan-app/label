import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Globe, Lock, X } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { ExitPicker } from "./exit-picker"
import type { RouteExit } from "./routing"

const exits: RouteExit[] = [
  { id: "direct", label: "Direct", tone: "ok", icon: <Globe /> },
  { id: "home", label: "Home router", tone: "primary", icon: <Lock /> },
  { id: "travel", label: "Travel exit", tone: "primary", icon: <Lock /> },
  { id: "block", label: "Block", tone: "danger", icon: <X /> },
]

const meta = {
  title: "Components/Network/ExitPicker",
  component: ExitPicker,
  args: { label: "Traffic goes", exits, value: "direct", onValueChange: fn() },
} satisfies Meta<typeof ExitPicker>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [value, setValue] = useState("home")
  return <ExitPicker label="Traffic goes" exits={exits} value={value} onValueChange={setValue} />
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Blocked: Story = { args: { value: "block" } }

export const Disabled: Story = { args: { disabled: true } }

export const UnknownExit: Story = { args: { value: "removed-profile" } }

export const ManyExits: Story = {
  args: {
    exits: many(30, (index) => ({ id: `vpn-${index}`, label: `Exit ${index + 1}`, tone: "primary" as const })),
    value: "vpn-3",
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <ExitPicker {...args} exits={[{ id: "long", label: text.unbroken, tone: "primary" }]} value="long" />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ExitPicker {...args} label="حركة المرور" exits={[{ id: "direct", label: "مباشر", tone: "ok" }]} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ExitPicker {...args} />
    </LookGrid>
  ),
}
