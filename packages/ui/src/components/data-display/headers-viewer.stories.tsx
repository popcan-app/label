import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HeadersViewer } from "./headers-viewer"

const response = [
  { name: "content-type", value: "application/json; charset=utf-8" },
  { name: "Set-Cookie", value: "session=example; Path=/; HttpOnly" },
  { name: "cache-control", value: "no-store" },
  { name: "Authorization", value: "Bearer example" },
  { name: "x-request-id", value: "req-29f1c0d4e8b7" },
  {
    name: "content-security-policy",
    value: "default-src 'self'; img-src 'self' https://cdn.example.com data:; script-src 'self'",
  },
]

const meta = {
  title: "Components/DataDisplay/HeadersViewer",
  component: HeadersViewer,
  args: { headers: response },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof HeadersViewer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Unsorted: Story = {
  args: { sorted: false },
}

export const SensitiveRevealed: Story = {
  args: { revealSensitive: true },
}

export const LongValuesNarrow: Story = {
  render: (args) => (
    <Narrow>
      <HeadersViewer {...args} headers={[...response, { name: text.unbroken, value: text.long }]} />
    </Narrow>
  ),
}

export const ManyCapped: Story = {
  args: { headers: many(80, (i) => ({ name: `x-trace-${i}`, value: String(i) })), maxItems: 20 },
}

export const Empty: Story = {
  args: { headers: [] },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <HeadersViewer {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <HeadersViewer {...args} headers={response.slice(0, 3)} />
    </LookGrid>
  ),
}
