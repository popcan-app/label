import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import { looks, type LookId } from "@popcan/tokens/looks"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { AppearancePanel } from "./appearance-panel"

const meta = {
  title: "Components/AppearancePanel",
  component: AppearancePanel,
  args: {
    look: "milk",
    onLookChange: fn(),
    glass: true,
    onGlassChange: fn(),
    glassDescription: "Sidebar and toolbars blur what is behind them",
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof AppearancePanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFollowSystem: Story = {
  args: {
    followSystem: true,
    onFollowSystemChange: fn(),
    followSystemDescription: "Milk in light mode, Ink in dark mode",
  },
}

export const GlassOff: Story = { args: { glass: false, look: "ink" } }

export const LooksOnly: Story = { args: { lookLabel: null, looksLabel: "Look", onGlassChange: undefined } }

export const Disabled: Story = { args: { disabled: true, onFollowSystemChange: fn() } }

function AppearanceDemo() {
  const [look, setLook] = useState<LookId>("milk")
  const [glass, setGlass] = useState(true)
  const [follow, setFollow] = useState(false)
  return (
    <AppearancePanel
      look={look}
      onLookChange={(next) => {
        setLook(next)
        setFollow(false)
      }}
      glass={glass}
      onGlassChange={setGlass}
      followSystem={follow}
      onFollowSystemChange={setFollow}
    />
  )
}

export const Interactive: Story = { render: () => <AppearanceDemo /> }

const darkOnly = looks.filter((look) => look.scheme === "dark")

export const FewLooks: Story = { args: { looks: darkOnly, look: "ink" } }

export const ZeroLooks: Story = { args: { looks: [] } }

const longLooks = [{ id: "milk", name: text.unbroken, scheme: "light" }, ...looks.slice(1)] as const

export const LongText: Story = {
  args: {
    looks: longLooks,
    lookLabel: text.long,
    glassLabel: text.long,
    glassDescription: text.unbroken,
    onFollowSystemChange: fn(),
    followSystemLabel: text.unbroken,
  },
  render: (args) => (
    <Narrow width={200}>
      <AppearancePanel {...args} />
    </Narrow>
  ),
}

const rtlSchemes = { light: "فاتح", dark: "داكن" }

export const RightToLeft: Story = {
  args: { lookLabel: "المظهر", glassLabel: "زجاج مصنفر", glassDescription: undefined, schemeLabels: rtlSchemes },
  render: (args) => (
    <div dir="rtl">
      <AppearancePanel {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AppearancePanel {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div>{Story()}</div>],
}
