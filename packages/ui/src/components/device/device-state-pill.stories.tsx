import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { DeviceStatePill } from "./device-state-pill"

const meta = {
  title: "Components/Device/DeviceStatePill",
  component: DeviceStatePill,
  args: { state: "online" },
} satisfies Meta<typeof DeviceStatePill>

export default meta
type Story = StoryObj<typeof meta>

const states = ["asleep", "waking", "online", "sleeping", "failed"] as const

export const Online: Story = {}

export const Asleep: Story = { args: { state: "asleep" } }

export const Waking: Story = { args: { state: "waking" } }

export const Sleeping: Story = { args: { state: "sleeping" } }

export const Failed: Story = { args: { state: "failed" } }

export const AllStates: Story = {
  render: (args) => (
    <Row>
      {states.map((state) => (
        <DeviceStatePill key={state} {...args} state={state} />
      ))}
    </Row>
  ),
}

export const LongLabel: Story = {
  render: (args) => (
    <Narrow width={140}>
      <DeviceStatePill {...args} label={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DeviceStatePill {...args} label="متصل" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        {states.map((state) => (
          <DeviceStatePill key={state} {...args} state={state} />
        ))}
      </Row>
    </LookGrid>
  ),
}
