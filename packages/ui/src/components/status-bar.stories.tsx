import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HardDrive, Wifi } from "lucide-react"
import { StatusBar, StatusBarItem, StatusBarSpacer } from "./status-bar"
import { StatusDot } from "./status-dot"

const meta = {
  title: "Components/StatusBar",
  component: StatusBar,
} satisfies Meta<typeof StatusBar>

export default meta
type Story = StoryObj<typeof meta>

const items = (
  <>
    <StatusBarItem>7 items</StatusBarItem>
    <StatusBarItem icon={<HardDrive aria-hidden />}>38 of 200 GB used</StatusBarItem>
    <StatusBarSpacer />
    <StatusBarItem icon={<StatusDot status="ok" label={null} />}>lab.example.net</StatusBarItem>
    <StatusBarItem icon={<Wifi aria-hidden />}>Synced 14:10</StatusBarItem>
  </>
)

export const Default: Story = { args: { children: items } }

export const Empty: Story = { args: { children: null } }

export const LongText: Story = {
  render: () => (
    <Narrow width={300}>
      <StatusBar>
        <StatusBarItem>{text.long}</StatusBarItem>
        <StatusBarItem>{text.unbroken}</StatusBarItem>
      </StatusBar>
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <StatusBar>{items}</StatusBar>
    </LookGrid>
  ),
}
