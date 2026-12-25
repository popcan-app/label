import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { ConsentBlock, ConsentCheck } from "./consent-block"

const meta = {
  title: "Components/ConsentBlock",
  component: ConsentBlock,
  args: {
    title: "Weekly summaries by mail",
    statement: "I agree to get one summary by mail every Monday.",
    action: "Turn on",
    onAgree: fn(),
    children: <p>A summary lists your tasks and events of the past week. You can stop it at any time.</p>,
    more: (
      <Button variant="ghost" size="lg">
        See an example
      </Button>
    ),
  },
} satisfies Meta<typeof ConsentBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Agreed: Story = { args: { defaultChecked: true } }

export const Saving: Story = { args: { defaultChecked: true, loading: true } }

export const NotSaved: Story = { args: { defaultChecked: true, error: "Your answer was not saved. Try again." } }

function OnlyTheBox() {
  const [checked, setChecked] = useState(false)
  return (
    <ConsentCheck checked={checked} onCheckedChange={setChecked}>
      I understand
    </ConsentCheck>
  )
}

export const Check: Story = { render: () => <OnlyTheBox /> }

export const LongText: Story = {
  args: { title: text.unbroken, statement: `${text.long} ${text.unbroken}` },
  render: (args) => (
    <Narrow width={320}>
      <ConsentBlock {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = { args: { dir: "rtl", statement: "أفهم" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <ConsentBlock {...args} />
    </LookGrid>
  ),
}
