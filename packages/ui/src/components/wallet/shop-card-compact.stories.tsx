import { longShopNames, LookGrid, Narrow, sampleBars, samplePng } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { ShopCardCompact, type ShopCardCompactProps } from "./shop-card-compact"

function Controlled(args: ShopCardCompactProps) {
  const [open, setOpen] = useState(args.codeOpen)
  return <ShopCardCompact {...args} codeOpen={open} onCodeOpenChange={setOpen} />
}

const meta = {
  title: "Components/Wallet/ShopCardCompact",
  component: ShopCardCompact,
  args: {
    name: "Greenleaf",
    subtitle: "Loyalty card, Gold",
    balance: "1,240",
    unit: "points, €12.40",
    color: "green",
    bars: sampleBars(61, 3),
    number: "2 900001 234566",
    onCodeOpenChange: fn(),
  },
  decorators: [(Story) => <div className="w-120 max-w-full">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof ShopCardCompact>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CodeShown: Story = { args: { codeOpen: true } }

export const WithLogo: Story = {
  args: { logo: <img src={samplePng} alt="" className="size-full object-cover" />, color: "amber" },
}

export const NoCode: Story = { args: { bars: undefined } }

export const LongName: Story = {
  args: { name: longShopNames.german, subtitle: longShopNames.lithuanian },
  render: (args) => (
    <Narrow width={300}>
      <Controlled {...args} />
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Controlled {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
