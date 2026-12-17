import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { ExitPicker } from "../network/exit-picker"
import type { RouteExit } from "../network/routing"
import { Panel } from "../panel"
import { AgentAccessRow, AppAccessRow, type AgentAccess } from "./access-row"

const gets = [
  { value: "off", label: "Off" },
  { value: "empty", label: "Nothing inside", description: "The app sees an empty address book" },
  { value: "real", label: "Yours" },
]

const meta = {
  title: "Components/Apps/AccessRow",
  component: AppAccessRow,
  args: { label: "Contacts", options: gets, value: "empty", onValueChange: fn() },
  render: (args) => (
    <Panel padding="lg">
      <AppAccessRow {...args} />
    </Panel>
  ),
} satisfies Meta<typeof AppAccessRow>

export default meta
type Story = StoryObj<typeof meta>

function Agent({ label, start, description }: { label: string; start: AgentAccess; description?: string }) {
  const [own, setOwn] = useState<AgentAccess>()
  return (
    <AgentAccessRow
      label={label}
      description={description}
      value={own ?? start}
      inherited={own === undefined}
      onValueChange={setOwn}
      onReset={own === undefined ? undefined : () => setOwn(undefined)}
    />
  )
}

const exits: RouteExit[] = [
  { id: "direct", label: "Like the phone", tone: "neutral" },
  { id: "vpn", label: "VPN in Oslo", tone: "ok" },
]

const board = (
  <Panel padding="lg">
    <Agent label="Open and look" start="allow" />
    <Agent label="Type and press" start="allow" />
    <Agent label="Send messages" start="ask" description="Shows you the text first" />
    <Agent label="Pay" start="never" />
    <AppAccessRow label="Place" options={gets.slice(0, 2)} value="off" inherited onValueChange={fn()} />
    <AppAccessRow
      label="Internet"
      description="Where the app goes online from"
      control={<ExitPicker exits={exits} value="vpn" onValueChange={fn()} label="Internet" />}
    />
  </Panel>
)

export const Default: Story = {}

export const Board: Story = { render: () => board }

export const Inherited: Story = { args: { inherited: true } }

export const Chosen: Story = { args: { onReset: fn() } }

export const NotChosenYet: Story = { args: { value: undefined } }

export const Saving: Story = { args: { pending: true } }

export const Failed: Story = { args: { error: "The phone did not save it. Try again." } }

export const Disabled: Story = { args: { disabledReason: "This app never asks for contacts" } }

export const Stacked: Story = { args: { layout: "stacked" } }

export const NoOptions: Story = { args: { options: [], value: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={300}>
      <AppAccessRow
        {...args}
        label={text.long}
        description={text.unbroken}
        options={[
          { value: "a", label: text.short },
          { value: "b", label: text.long },
        ]}
        value="a"
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = { render: () => <div dir="rtl">{board}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{board}</LookGrid> }
