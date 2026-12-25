import { LookGrid } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { ModeSwitch, type ShellMode } from "./mode-switch"

const meta = {
  title: "Components/ModeSwitch",
  component: ModeSwitch,
  args: { mode: "everyday", onModeChange: fn() },
} satisfies Meta<typeof ModeSwitch>

export default meta
type Story = StoryObj<typeof meta>

function Switching() {
  const [mode, setMode] = useState<ShellMode>("everyday")
  return <ModeSwitch mode={mode} onModeChange={setMode} />
}

export const Default: Story = { render: () => <Switching /> }

export const Develop: Story = { args: { mode: "develop" } }

export const Disabled: Story = { args: { disabled: true } }

export const RightToLeft: Story = { args: { dir: "rtl" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <ModeSwitch mode="develop" onModeChange={fn()} />
    </LookGrid>
  ),
}
