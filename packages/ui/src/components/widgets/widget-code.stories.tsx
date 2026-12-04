import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { sampleBars, sampleMatrix } from "./samples"
import { WidgetCode } from "./widget-code"

const qr = sampleMatrix(21, 4)
const bars = sampleBars(61, 2)

const meta = {
  title: "Components/Widgets/WidgetCode",
  component: WidgetCode,
  args: { kind: "qr", modules: qr, label: "Entry code", caption: "EX-0042-7731" },
  decorators: [(Story) => <div className="w-44">{Story()}</div>],
} satisfies Meta<typeof WidgetCode>

export default meta
type Story = StoryObj<typeof meta>

export const Qr: Story = {}

export const Barcode: Story = {
  args: { kind: "barcode", bars, label: "Card barcode", caption: "BC-0042-7731" },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
}

export const Sizes: Story = {
  render: () => (
    <Row>
      {[21, 25, 41, 57].map((size) => (
        <div key={size} className="w-32">
          <WidgetCode
            kind="qr"
            modules={sampleMatrix(size, size)}
            label={`${size} modules`}
            caption={`${size}×${size}`}
          />
        </div>
      ))}
    </Row>
  ),
}

export const Empty: Story = { args: { modules: [], caption: undefined } }

export const LongCaption: Story = {
  render: () => (
    <Narrow width={200}>
      <WidgetCode kind="barcode" bars={bars} label="Card barcode" caption={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="w-72">
      <WidgetCode kind="barcode" bars={bars} label="رمز البطاقة" caption="BC-0042-7731" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <div className="w-32">
        <WidgetCode kind="qr" modules={qr} label="Entry code" />
      </div>
    </LookGrid>
  ),
}
