import { longShopNames, LookGrid, Narrow, samplePng, sampleShopOffers, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { OfferPicture, OfferTile, type OfferTileData } from "./offer-tile"

const base: OfferTileData = { ...sampleShopOffers[0], id: "coffee", title: "Ground coffee Oakrow", image: samplePng }

const meta = {
  title: "Components/Wallet/OfferTile",
  component: OfferTile,
  args: { offer: base, onClick: fn() },
  decorators: [(Story) => <div className="w-60 max-w-full">{Story()}</div>],
} satisfies Meta<typeof OfferTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoPicture: Story = { args: { offer: { ...base, image: undefined } } }

export const OnlyItsCategory: Story = {
  args: { offer: { id: "pears", title: "Pears", fallback: "Fruit and vegetables", price: "€1.29" } },
}

export const NoOldPrice: Story = { args: { offer: { ...base, oldPrice: undefined, mark: undefined } } }

export const NoPrice: Story = {
  args: { offer: { ...base, price: undefined, oldPrice: undefined, mark: "2 for 1", personal: false } },
}

export const ForPoints: Story = {
  args: {
    offer: {
      id: "water",
      title: "Still water Clearwell",
      text: "1.5 L",
      image: samplePng,
      price: "100",
      unit: "points",
    },
  },
}

export const On: Story = { args: { offer: { ...base, status: "On" } } }

export const LongNames: Story = {
  render: () => (
    <div className="grid gap-3">
      {[longShopNames.german, longShopNames.lithuanian, text.unbroken].map((title) => (
        <Narrow key={title} width={176}>
          <OfferTile offer={{ ...base, title, text: title, until: "galioja iki sausio 10 d." }} />
        </Narrow>
      ))}
    </div>
  ),
}

export const Pictures: Story = {
  render: () => (
    <div className="grid gap-3">
      <OfferPicture id="a" image={samplePng} mark="-39%" size="dialog" />
      <OfferPicture id="b" mark="-30%" />
      <OfferPicture id="c" image={samplePng} size="row" />
      <OfferPicture id="d" mark="-20%" size="row" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <OfferTile {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
