import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Panel } from "./panel"

const editButton = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Edit
  </Button>
)

const meta = {
  title: "Components/Panel",
  component: Panel,
  args: {
    as: "section",
    title: "Where the money goes",
    children: <p className="text-sm text-muted-foreground">Test devices, build servers and new device images.</p>,
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Panel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = { args: { action: editButton } }

export const TitleVariant: Story = { args: { headingVariant: "title", headingAs: "h2" } }

export const Untitled: Story = { args: { title: undefined, as: "div" } }

export const Paddings: Story = {
  render: (args) => (
    <div className="grid gap-3">
      <Panel {...args} padding="none" title="No padding" />
      <Panel {...args} padding="sm" title="Small" />
      <Panel {...args} padding="md" title="Medium" />
      <Panel {...args} padding="lg" title="Large" />
    </div>
  ),
}

export const Empty: Story = { args: { children: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <Panel {...args} title={text.unbroken} action={editButton}>
        <p className="text-sm [overflow-wrap:anywhere]">{text.long}</p>
      </Panel>
    </Narrow>
  ),
}

export const ManyItems: Story = {
  args: {
    title: "Story so far",
    children: (
      <ul className="grid gap-1 text-sm">
        {many(12, (index) => (
          <li key={index} className="tabular-nums">
            Step {index + 1}
          </li>
        ))}
      </ul>
    ),
  },
}

export const ZeroItems: Story = {
  args: { title: "Story so far", children: <p className="text-sm text-muted-foreground">Nothing yet</p> },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Panel {...args} title="أين يذهب المال" action={editButton} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Panel {...args} />
    </LookGrid>
  ),
}
