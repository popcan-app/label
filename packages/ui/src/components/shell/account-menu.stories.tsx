import { LookGrid, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Heart, Moon, Newspaper, Server, Settings, Trophy, Zap } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { AccountMenu, type AccountMenuItem } from "./account-menu"

const items: AccountMenuItem[] = [
  { id: "settings", label: "Settings", icon: <Settings aria-hidden />, onSelect: fn() },
  { id: "usage", label: "Usage", icon: <Zap aria-hidden />, note: "€4.10 today", onSelect: fn() },
  { id: "hosting", label: "Hosting", icon: <Server aria-hidden />, onSelect: fn() },
  { id: "news", label: "News", icon: <Newspaper aria-hidden />, note: "2 new", separated: true, onSelect: fn() },
  { id: "achievements", label: "Achievements", icon: <Trophy aria-hidden />, note: "6 of 12", onSelect: fn() },
  { id: "support", label: "Support Popcan", icon: <Heart aria-hidden />, onSelect: fn() },
]

const look = (
  <IconButton label="Switch to the Ink look" onClick={fn()}>
    <Moon aria-hidden />
  </IconButton>
)

const meta = {
  title: "Components/AccountMenu",
  component: AccountMenu,
  args: { name: "Alex", server: "lab.example.net", items },
  decorators: [(Story) => <div className="w-66 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof AccountMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = { args: { action: look } }

export const Open: Story = { args: { defaultOpen: true } }

export const NoServer: Story = { args: { server: undefined } }

export const LongText: Story = {
  args: {
    name: text.unbroken,
    server: `${text.unbroken}.example.net`,
    items: [{ id: "long", label: text.long, note: text.long, onSelect: fn() }],
    defaultOpen: true,
  },
}

export const RightToLeft: Story = { decorators: [(Story) => <div dir="rtl">{Story()}</div>] }

export const LargeText: Story = { args: { action: look }, globals: { density: "large" } }

export const Looks: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <LookGrid>
      <AccountMenu {...args} />
    </LookGrid>
  ),
}
