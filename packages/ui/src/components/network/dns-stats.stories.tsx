import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DnsStats, type DnsDomainCount } from "./dns-stats"

const domains: DnsDomainCount[] = [
  { domain: "api.example.com", count: 1840 },
  { domain: "ads.example.net", count: 1210, blocked: true },
  { domain: "cdn.example.org", count: 960 },
  { domain: "telemetry.example.org", count: 610, blocked: true },
  { domain: "mail.example.com", count: 320 },
]

const trend = [310, 280, 260, 300, 420, 610, 880, 940, 870, 760, 690, 720]

const meta = {
  title: "Components/Network/DnsStats",
  component: DnsStats,
  args: {
    title: "DNS today",
    total: 12408,
    blocked: 1932,
    averageMs: 18,
    trend,
    resolverName: "Quiet DNS",
    resolverAddress: "192.0.2.14",
    domains,
    page: 1,
    pageSize: 5,
    onPageChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof DnsStats>

export default meta
type Story = StoryObj<typeof meta>

const manyDomains = many(120, (index) => ({
  domain: `host-${index}.example`,
  count: 2000 - index * 15,
  blocked: index % 7 === 0,
}))

function Paged() {
  const [page, setPage] = useState(1)
  return (
    <DnsStats
      title="DNS today"
      total={48210}
      blocked={5120}
      resolverName="Quiet DNS"
      domains={manyDomains}
      page={page}
      pageSize={10}
      onPageChange={setPage}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Paged /> }

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = { args: { state: "error", error: "The resolver did not answer", onRetry: fn() } }

export const Empty: Story = { args: { total: 0, blocked: 0, trend: [], domains: [], averageMs: undefined } }

export const ManyItems: Story = { args: { domains: manyDomains, page: 3, pageSize: 10 } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <DnsStats
        {...args}
        resolverName={text.long}
        resolverAddress="2001:db8:aaaa:bbbb:cccc:dddd:eeee:ffff"
        domains={[{ domain: `${text.unbroken}.example`, count: 12 }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DnsStats {...args} title="DNS اليوم" labels={{ resolver: "المحلل", topDomains: "أكثر النطاقات" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DnsStats {...args} />
    </LookGrid>
  ),
}
