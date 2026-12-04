import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { PublicId } from "./public-id"

const meta = {
  title: "Components/Auth/PublicId",
  component: PublicId,
  args: { id: "k7q2-m9xd-4fta", onCopy: fn() },
} satisfies Meta<typeof PublicId>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Copied: Story = { args: { copied: true } }

export const NoCopy: Story = { args: { onCopy: undefined } }

export const GroupsOfThree: Story = { args: { id: "a1b2c3d4e5f6", groupSize: 3 } }

export const Empty: Story = { args: { id: "" } }

export const LongId: Story = {
  args: { id: text.unbroken },
  render: (args) => (
    <Narrow width={180}>
      <PublicId {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PublicId {...args} label="المعرّف" copyLabel="نسخ المعرّف" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <PublicId {...args} />
    </LookGrid>
  ),
}
