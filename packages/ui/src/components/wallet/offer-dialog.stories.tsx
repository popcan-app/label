import { longShopNames, sampleBars, samplePng } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { OfferDialog, type OfferDetail } from "./offer-dialog"

const base: OfferDetail = {
  id: "coffee",
  title: "Ground coffee Oakrow",
  text: "500 g, all roasts. Coffee and tea",
  image: samplePng,
  mark: "-39%",
  price: "€5.49",
  oldPrice: "€8.99",
  saving: "you save €3.50",
  fields: [
    { id: "valid", label: "Valid", value: "Dec 29 to Jan 4" },
    { id: "kg", label: "Price for 1 kg", value: "€10.98" },
  ],
  hint: "Show your card at the till to get this price.",
}

const meta = {
  title: "Components/Wallet/OfferDialog",
  component: OfferDialog,
  args: {
    offer: base,
    onClose: fn(),
    onTurnOn: fn(),
    onCopy: fn(),
    actions: <Button variant="neutral">Show at till</Button>,
  },
} satisfies Meta<typeof OfferDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Product: Story = {}

export const ToTurnOn: Story = { args: { offer: { ...base, state: "off", hint: undefined } } }

export const On: Story = { args: { offer: { ...base, state: "on", hint: undefined } } }

export const OwnCode: Story = {
  args: { offer: { ...base, hint: undefined, code: "4400 1234", bars: sampleBars(61, 4) }, actions: undefined },
}

export const Challenge: Story = {
  args: {
    offer: {
      id: "bread",
      title: "Buy bread 5 times",
      text: "2 of 5",
      price: "+80",
      unit: "points",
      progress: 40,
      fallback: "Bread and bakery",
      terms: ["One purchase a day counts", "Points arrive on Monday"],
    },
    actions: undefined,
  },
}

export const LongName: Story = {
  args: {
    offer: { ...base, title: longShopNames.german, text: longShopNames.lithuanian, details: longShopNames.german },
  },
}
