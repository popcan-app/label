import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Copy } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import type { DataColumn } from "./cells"
import { ValueViewer } from "./value-viewer"

const columns = {
  title: { name: "title", type: "text", declaredType: "TEXT" },
  meta: { name: "meta", type: "json", declaredType: "TEXT" },
  banner: { name: "banner", type: "blob", declaredType: "BLOB" },
  expires: { name: "expires_at", type: "time", declaredType: "INTEGER" },
  points: { name: "points", type: "integer", declaredType: "INTEGER" },
} satisfies Record<string, DataColumn>

const pngHead = [
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x01,
  0x00, 0x00, 0x00, 0x00, 0xa0, 0x08, 0x06, 0x00, 0x00, 0x00, 0x3c, 0x8d, 0x2f, 0x1b, 0x00, 0x00, 0x00, 0x04, 0x73,
  0x42, 0x49, 0x54, 0x08, 0x08, 0x08, 0x08, 0x7c, 0x08, 0x64, 0x88,
]

const bigBlob = Uint8Array.from({ length: 9000 }, (_, i) => (i * 31) % 256)

const copyAction = (
  <IconButton size="sm" label="Copy value" onClick={fn()}>
    <Copy />
  </IconButton>
)

const meta = {
  title: "Components/DataBrowser/ValueViewer",
  component: ValueViewer,
  args: { column: columns.title, value: "Double points on dairy", timeZone: "UTC", actions: copyAction },
  decorators: [(Story) => <div className="w-80 rounded-xl bg-surface p-3">{Story()}</div>],
} satisfies Meta<typeof ValueViewer>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {}

export const MultilineAndInvisible: Story = {
  args: { value: "First line\nSecond line with a hidden ‮override‬\n\nعرض خاص على الفواكه" },
}

export const Json: Story = {
  args: { column: columns.meta, value: '{"tier":"gold","tags":["dairy","weekly"],"limit":1,"nested":{"a":[],"b":{}}}' },
}

export const JsonAsText: Story = { args: { ...Json.args, defaultJsonView: "text", onJsonViewChange: fn() } }

const wide = JSON.stringify({
  items: Array.from({ length: 140 }, (_, i) => ({ id: i, name: `Item ${i}` })),
  deep: { a: { b: { c: { d: { e: { f: { g: { h: { i: { j: "bottom" } } } } } } } } } },
  [text.unbroken]: text.long,
})

export const JsonTreeBounded: Story = {
  args: { column: columns.meta, value: wide, jsonMaxDepth: 4, jsonMaxNodes: 300, jsonPageSize: 25 },
}

export const JsonTreeNarrow: Story = {
  render: (args) => (
    <Narrow width={200}>
      <ValueViewer {...args} column={columns.meta} value={wide} />
    </Narrow>
  ),
}

export const EmptyJson: Story = { args: { column: columns.meta, value: "{}" } }

export const InvalidJson: Story = { args: { column: columns.meta, value: '{"tier": "gold", ' } }

export const Blob: Story = {
  args: { column: columns.banner, value: { type: "blob", size: 2458, mime: "image/png", bytes: pngHead } },
}

export const BlobWithPreview: Story = {
  args: {
    column: columns.banner,
    value: { type: "blob", size: 2458, mime: "image/png", bytes: pngHead },
    blobPreview: <span className="block h-15 w-24 rounded-lg bg-linear-135 from-ok to-primary shadow-card" />,
  },
}

export const BlobCapped: Story = {
  args: { column: columns.banner, value: { type: "blob", size: bigBlob.length, bytes: bigBlob } },
}

export const BlobWithoutBytes: Story = { args: { column: columns.banner, value: { type: "blob", size: 880 } } }

export const Time: Story = { args: { column: columns.expires, value: 1765065600, timeZone: "Europe/Berlin" } }

export const NumberValue: Story = { args: { column: columns.points, value: 18450 } }

export const Null: Story = { args: { value: null } }

export const EmptyString: Story = { args: { value: "" } }

export const NoSelection: Story = { args: { column: undefined, actions: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <ValueViewer {...args} value={`${text.long} ${text.unbroken}`} />
    </Narrow>
  ),
}

export const CappedText: Story = { args: { value: text.long.repeat(40), maxChars: 300 } }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-3">
      <ValueViewer {...args} value="عرض خاص على الفواكه" />
      <ValueViewer {...args} column={columns.meta} value='{"title":"عرض خاص على الفواكه","points":150}' />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ValueViewer {...args} column={columns.meta} value='{"tier":"gold","limit":1}' />
    </LookGrid>
  ),
}
