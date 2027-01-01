import { longShopNames, LookGrid, Narrow, sampleCoupons, samplePng } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { CouponTile, type CouponTileData } from "./coupon-tile"

const base: CouponTileData = { ...sampleCoupons[0], id: "c1", title: "Coffee and tea", image: samplePng }

const meta = {
  title: "Components/Wallet/CouponTile",
  component: CouponTile,
  args: { coupon: base, onOpen: fn(), onTurnOn: fn() },
  decorators: [(Story) => <div className="w-66 max-w-full">{Story()}</div>],
} satisfies Meta<typeof CouponTile>

export default meta
type Story = StoryObj<typeof meta>

export const ToTurnOn: Story = {}

export const TurningOn: Story = { args: { coupon: { ...base, state: "turning" } } }

export const On: Story = { args: { coupon: { ...base, state: "on" } } }

export const PrizeDraw: Story = {
  args: {
    coupon: {
      id: "draw",
      title: "Winter draw: a car and 12 gift cards",
      text: "One more for every €20 you spend",
      head: "5 tickets",
      until: "until Jan 31",
    },
  },
}

export const OwnColour: Story = { args: { coupon: { ...base, color: "yellow" } } }

export const NoPicture: Story = { args: { coupon: { ...base, image: undefined } } }

export const LongNames: Story = {
  render: (args) => (
    <div className="grid gap-3">
      {[longShopNames.german, longShopNames.lithuanian].map((title) => (
        <Narrow key={title} width={276}>
          <CouponTile {...args} coupon={{ ...base, title, text: title, until: "galioja iki sausio 10 d." }} />
        </Narrow>
      ))}
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CouponTile {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
