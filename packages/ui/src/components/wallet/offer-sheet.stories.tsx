import { longShopNames, samplePng, sampleShopCategories } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { OfferSheet } from "./offer-sheet"

const sorts = [
  { id: "you", label: "Best for you" },
  { id: "discount", label: "Biggest discount" },
  { id: "ends", label: "Ends soon" },
  { id: "name", label: "A to Z" },
]

const all = { id: "", name: "All products", count: 381 }

const meta = {
  title: "Components/Wallet/OfferSheet",
  component: OfferSheet,
  args: {
    open: true,
    onOpenChange: fn(),
    sorts,
    sort: "you",
    onSort: fn(),
    category: "",
    categories: [
      all,
      ...sampleShopCategories.map((c, i) => ({
        id: c.id,
        name: c.name,
        count: c.count,
        image: i < 4 ? samplePng : undefined,
      })),
    ],
    onCategory: fn(),
  },
} satisfies Meta<typeof OfferSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SortsOnly: Story = { args: { categories: undefined } }

export const LongNames: Story = {
  args: {
    categories: [all, { id: "de", name: longShopNames.german, count: 3 }, { id: "lt", name: longShopNames.lithuanian }],
    category: "de",
  },
}
