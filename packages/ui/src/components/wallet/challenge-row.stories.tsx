import { longShopNames, LookGrid, Narrow, samplePng } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ChallengeRow, type ChallengeRowData } from "./challenge-row"

const base: ChallengeRowData = {
  id: "bread",
  title: "Buy bread 5 times",
  text: "2 of 5",
  image: samplePng,
  progress: 40,
  reward: "+80",
  unit: "points",
  until: "until Jan 31",
}

const meta = {
  title: "Components/Wallet/ChallengeRow",
  component: ChallengeRow,
  args: { challenge: base, onOpen: fn() },
  decorators: [(Story) => <div className="w-160 max-w-full">{Story()}</div>],
} satisfies Meta<typeof ChallengeRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NotBegun: Story = { args: { challenge: { ...base, progress: 0, text: "€0 of €30" } } }

export const NoPicture: Story = { args: { challenge: { ...base, image: undefined } } }

export const LongName: Story = {
  render: (args) => (
    <Narrow width={350}>
      <ChallengeRow {...args} challenge={{ ...base, title: longShopNames.german, text: longShopNames.lithuanian }} />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ChallengeRow {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
