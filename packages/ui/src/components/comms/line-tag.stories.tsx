import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { LineTag } from "./line-tag"
import { mailAccents } from "./mail-account-dot"

const meta = {
  title: "Components/Comms/LineTag",
  component: LineTag,
  args: { label: "US number", accent: "primary" },
} satisfies Meta<typeof LineTag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Accents: Story = {
  render: () => (
    <Row>
      {mailAccents.map((accent) => (
        <LineTag key={accent} accent={accent} label={`Line ${accent}`} />
      ))}
    </Row>
  ),
}

export const Short: Story = { args: { label: "UK" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={120}>
      <LineTag {...args} label={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LineTag {...args} label="الرقم الأمريكي" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LineTag {...args} />
    </LookGrid>
  ),
}
