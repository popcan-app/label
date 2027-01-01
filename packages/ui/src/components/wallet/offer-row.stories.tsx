import { longShopNames, LookGrid, Narrow, samplePng } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { OfferRow, type OfferRowData } from "./offer-row"

const base: OfferRowData = {
  id: "yoghurt",
  title: "Strawberry yoghurt Meadow",
  text: "4 x 125 g",
  image: samplePng,
  value: "€1.19",
  oldPrice: "€1.99",
  when: "until Jan 4",
}

const meta = {
  title: "Components/Wallet/OfferRow",
  component: OfferRow,
  args: { offer: base },
  decorators: [(Story) => <div className="w-120 max-w-full">{Story()}</div>],
} satisfies Meta<typeof OfferRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Ended: Story = { args: { offer: { ...base, when: "Ended Dec 31", ended: true } } }

export const NoPriceOrPicture: Story = {
  args: {
    offer: {
      id: "eggs",
      title: "Eggs, pack of 10",
      text: "For you",
      mark: "-20%",
      value: "-20%",
      when: "Turn on by Jan 7",
    },
  },
}

export const LongName: Story = {
  render: () => (
    <Narrow width={320}>
      <OfferRow offer={{ ...base, title: longShopNames.german, text: longShopNames.lithuanian }} />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <OfferRow {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
