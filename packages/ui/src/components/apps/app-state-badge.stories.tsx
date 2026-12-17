import { LookGrid, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AppStateBadge, AppStateText } from "./app-state-badge"
import { appStates } from "./app-state"

const meta = {
  title: "Components/Apps/AppStateBadge",
  component: AppStateBadge,
  args: { state: "agent" },
  argTypes: { state: { control: "select", options: appStates } },
} satisfies Meta<typeof AppStateBadge>

export default meta
type Story = StoryObj<typeof meta>

const all = (
  <div className="grid gap-2">
    {appStates.map((state) => (
      <Row key={state}>
        <AppStateBadge state={state} />
        <AppStateText state={state} />
      </Row>
    ))}
  </div>
)

export const Default: Story = {}

export const AllStates: Story = { render: () => all }

export const LongText: Story = {
  render: () => (
    <div className="flex w-40">
      <AppStateText state="needs-you" labels={{ "needs-you": text.long }} />
    </div>
  ),
}

export const RightToLeft: Story = { render: () => <div dir="rtl">{all}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{all}</LookGrid> }
