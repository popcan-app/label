import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { FlowDetail, type FlowMessage } from "./flow-detail"

const request: FlowMessage = {
  headers: [
    { name: "Accept", value: "application/json" },
    { name: "Authorization", value: "Bearer invented-token" },
    { name: "User-Agent", value: "ExampleApp/4.2 (Android 16)" },
  ],
  body: '{"query":"blue shoes","page":2}',
}

const response: FlowMessage = {
  headers: [
    { name: "Content-Type", value: "application/json; charset=utf-8" },
    { name: "Cache-Control", value: "no-store" },
    { name: "Set-Cookie", value: "session=invented; Path=/; HttpOnly" },
  ],
  body: JSON.stringify(
    {
      items: [
        { id: 1, name: "Blue shoes", price: 49 },
        { id: 2, name: "Navy shoes", price: 52 },
      ],
      next: 3,
    },
    null,
    2,
  ),
}

const meta = {
  title: "Components/Network/FlowDetail",
  component: FlowDetail,
  args: {
    method: "POST",
    host: "api.example.com",
    path: "/v1/search",
    status: 200,
    durationMs: 184,
    request,
    response,
    onTabChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof FlowDetail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const RequestTab: Story = { args: { defaultTab: "request" } }

export const SecretsRevealed: Story = { args: { revealSensitive: true } }

export const BinaryBody: Story = {
  args: {
    path: "/images/logo.png",
    method: "GET",
    response: { headers: [{ name: "Content-Type", value: "image/png" }], binary: true, bodySize: 48_213 },
  },
}

export const TruncatedBody: Story = {
  args: { response: { headers: [], body: text.long.repeat(40) }, maxPreviewChars: 400 },
}

export const NoBody: Story = { args: { status: 204, response: { headers: [] } } }

export const Pending: Story = { args: { status: null, durationMs: null, response: null } }

export const Failed: Story = { args: { status: null, failed: true, response: null } }

export const ServerError: Story = { args: { status: 503, response: { headers: [], body: "Service unavailable" } } }

export const LongUrl: Story = {
  render: (args) => (
    <Narrow width={280}>
      <FlowDetail
        {...args}
        host={text.unbroken}
        path={`/${text.unbroken}?q=${text.long}`}
        response={{ headers: [{ name: text.unbroken, value: text.long }], body: text.unbroken.repeat(6) }}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <FlowDetail
        {...args}
        response={{ headers: [], body: "مرحبا بالعالم" }}
        labels={{ request: "الطلب", response: "الاستجابة", headers: "الترويسات", body: "المحتوى" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <FlowDetail {...args} />
    </LookGrid>
  ),
}
