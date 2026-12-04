import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { emptyTrafficFilter, type TrafficFilter, type TrafficFlow } from "./traffic"
import { TrafficList } from "./traffic-list"

const hosts = ["api.example.com", "cdn.example.net", "telemetry.example.org", "shop.example.test"]
const methods = ["GET", "GET", "POST", "GET", "PUT", "DELETE"]
const statuses: (number | null)[] = [200, 200, 204, 304, 404, 500, 200, null]
const start = Date.UTC(2026, 11, 4, 14, 0, 0)

const flows: TrafficFlow[] = many(140, (index) => ({
  id: `flow-${index}`,
  method: methods[index % methods.length] ?? "GET",
  host: hosts[index % hosts.length] ?? "example.com",
  path: `/v1/items/${index}?page=${index % 7}`,
  status: statuses[index % statuses.length] ?? null,
  failed: index % 23 === 22,
  size: index % 5 === 0 ? null : (index * 937) % 250_000,
  durationMs: index % 8 === 7 ? null : (index * 53) % 4200,
  startedAt: start + index * 1700,
}))

const longFlows: TrafficFlow[] = [
  { ...flows[0]!, id: "long-1", host: text.unbroken, path: `/${text.unbroken}/${text.long}` },
  { ...flows[1]!, id: "long-2", path: `/search?q=${text.unbroken}` },
]

const meta = {
  title: "Components/Network/TrafficList",
  component: TrafficList,
  args: { flows: flows.slice(0, 12), page: 1, onPageChange: fn(), onSelect: fn() },
} satisfies Meta<typeof TrafficList>

export default meta
type Story = StoryObj<typeof meta>

function TrafficDemo({ source = flows }: { source?: TrafficFlow[] }) {
  const [filter, setFilter] = useState<TrafficFilter>(emptyTrafficFilter)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <TrafficList
      flows={source}
      filter={filter}
      onFilterChange={(next) => {
        setFilter(next)
        setPage(1)
      }}
      page={page}
      pageSize={25}
      onPageChange={setPage}
      selectedId={selected}
      onSelect={setSelected}
    />
  )
}

export const Default: Story = {}

export const FiltersAndPaging: Story = { render: () => <TrafficDemo /> }

export const Selected: Story = { args: { selectedId: "flow-3" } }

export const NoMatch: Story = {
  args: { filter: { ...emptyTrafficFilter, host: "nothing.example" }, onFilterChange: fn() },
}

export const Loading: Story = { args: { flows: [], loading: true } }

export const Failed: Story = { args: { error: "The proxy stopped answering", onRetry: fn() } }

export const Empty: Story = { args: { flows: [] } }

export const Narrowed: Story = {
  render: (args) => (
    <Narrow width={300}>
      <TrafficList {...args} flows={longFlows} onFilterChange={fn()} />
    </Narrow>
  ),
}

export const ManyItems: Story = { args: { flows, pageSize: 100 } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TrafficList
        {...args}
        onFilterChange={fn()}
        labels={{ hostFilter: "تصفية حسب المضيف", method: "الطريقة", request: "الطلب", status: "الحالة" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TrafficList {...args} flows={flows.slice(0, 5)} />
    </LookGrid>
  ),
}
