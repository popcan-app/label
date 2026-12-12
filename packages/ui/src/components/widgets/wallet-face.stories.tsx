import { LookGrid, Narrow, Row, sampleBars, sampleMatrix, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Gift } from "lucide-react"
import { WalletFace, WalletStamps } from "./wallet-face"
import { WidgetCode } from "./widget-code"

const barcode = <WidgetCode kind="barcode" bars={sampleBars(61, 3)} label="Card barcode" caption="GL 4400 1234 5678" />
const qr = (
  <WidgetCode kind="qr" modules={sampleMatrix(21, 5)} label="Entry code" className="max-w-28 justify-self-start" />
)
const gift = <Gift />
const stamps = <span>3 stamps to a free coffee</span>

const meta = {
  title: "Components/Widgets/WalletFace",
  component: WalletFace,
  args: {
    name: "Greenleaf",
    subtitle: "Points · Gold",
    tone: "brand",
    balance: "18,450",
    unit: "pts",
    number: "GL 4400 1234 5678",
  },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof WalletFace>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { children: "≈ €184 in points" } }

export const WithBarcode: Story = { args: { code: barcode, number: undefined } }

export const WithQr: Story = { args: { code: qr, tone: "stage", name: "City Museum", subtitle: "Dec 12 · 14:00" } }

export const AppColour: Story = {
  args: { color: "green", name: "Greenleaf Market", subtitle: "Gold member", code: barcode, number: undefined },
}

export const AppColours: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <Row>
      {(["green", "amber", "blue", "yellow", "violet", "red", "charcoal"] as const).map((color) => (
        <div key={color} className="w-64">
          <WalletFace {...args} color={color} subtitle={color} />
        </div>
      ))}
    </Row>
  ),
}

const paint = (digits: string) => `#${digits}`

export const AppPaint: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <Row>
      {["0b6e4f", "e30613", "ffd400", "1a1a2e", "f5f5f5"].map((digits) => (
        <div key={digits} className="w-64">
          <WalletFace {...args} paint={paint(digits)} subtitle={paint(digits)} />
        </div>
      ))}
    </Row>
  ),
}

export const Stamps: Story = {
  args: {
    color: "brown",
    name: "Bean & Co",
    subtitle: "Stamps",
    balance: "7",
    unit: "of 10",
    number: undefined,
    code: barcode,
    children: <WalletStamps have={7} of={10} label="7 of 10 stamps" />,
  },
}

export const NoStamps: Story = {
  args: { ...Stamps.args, balance: "0", children: <WalletStamps have={0} of={10} label="0 of 10 stamps" /> },
}

export const Fill: Story = {
  decorators: [(Story) => <div className="h-42 w-84 max-w-full">{Story()}</div>],
  args: { color: "green", fill: true, name: "Greenleaf", subtitle: "Gold member", code: barcode, number: undefined },
}

export const Revealed: Story = { args: { revealNumber: true } }

export const Compact: Story = { args: { compact: true } }

export const Tones: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <Row>
      {(["brand", "primary", "agent", "danger", "stage", "paper"] as const).map((tone) => (
        <div key={tone} className="w-64">
          <WalletFace {...args} tone={tone} subtitle={tone} />
        </div>
      ))}
    </Row>
  ),
}

export const GiftCard: Story = {
  args: {
    logo: gift,
    name: "Gift card",
    subtitle: "Bookshop",
    balance: "€25.00",
    unit: "left of €40",
    children: stamps,
  },
}

export const NoNumber: Story = { args: { number: undefined, balance: undefined, unit: undefined } }

export const LongText: Story = {
  decorators: [(Story) => <Narrow width={240}>{Story()}</Narrow>],
  args: {
    name: text.long,
    subtitle: text.unbroken,
    number: text.unbroken,
    balance: text.unbroken,
    unit: text.long,
    children: text.long,
  },
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: { name: "المتجر الأخضر", subtitle: "نقاط · ذهبي", unit: "نقطة", code: barcode },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <WalletFace {...args} />
    </LookGrid>
  ),
}
