import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Gift } from "lucide-react"
import { sampleBars, sampleMatrix } from "./samples"
import { WalletFace } from "./wallet-face"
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
