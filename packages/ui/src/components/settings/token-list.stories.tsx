import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Plus } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import type { CapabilityDef } from "./settings"
import { TokenList, type TokenItem } from "./token-list"

const now = Date.UTC(2026, 11, 4, 14, 30)
const minute = 60_000
const day = 86_400_000

const capabilities: CapabilityDef[] = [
  { id: "screen", label: "See screens", group: "devices" },
  { id: "input", label: "Act", group: "devices", risky: true },
  { id: "widgets.read", label: "Read widgets", group: "studio" },
  { id: "backups.read", label: "Read backups", group: "studio" },
  { id: "skills.run", label: "Run skills", group: "studio" },
  { id: "vault.read", label: "Read vault entries", group: "vault", risky: true },
]

const tokens: TokenItem[] = [
  {
    id: "t1",
    name: "home-automation",
    hint: "pk_…7f3a",
    capabilities: ["widgets.read"],
    scope: "All devices",
    lastUsedAt: now - 28 * minute,
    expiresAt: now + 21 * day,
  },
  {
    id: "t2",
    name: "Claude Desktop",
    kind: "MCP client",
    capabilities: ["screen", "input", "vault.read", "skills.run"],
    scope: "Work phone",
    lastUsedAt: now - 3 * day,
    expiresAt: now + 3 * day,
  },
  {
    id: "t3",
    name: "backup-check",
    hint: "pk_…c19e",
    capabilities: ["backups.read"],
    lastUsedAt: null,
    expiresAt: null,
  },
  {
    id: "t4",
    name: "old-script",
    hint: "pk_…0b21",
    capabilities: ["screen"],
    lastUsedAt: now - 40 * day,
    expiresAt: now - 2 * day,
  },
]

const newToken = (
  <Button size="sm" variant="primary">
    <Plus aria-hidden />
    New token
  </Button>
)

const meta = {
  title: "Components/Settings/TokenList",
  component: TokenList,
  args: { tokens, capabilities, now, onRevoke: fn() },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof TokenList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Revoking: Story = { args: { revokingId: "t2" } }

export const RevokeLocked: Story = {
  args: {
    tokens: [{ ...tokens[0], id: "x", name: "built-in", capabilities: [], revokeDisabledReason: "Popcan uses it" }],
  },
}

export const ReadOnly: Story = { args: { onRevoke: undefined } }

export const Loading: Story = { args: { loading: true } }

export const LoadFailed: Story = { args: { error: "The server did not answer.", onRetry: fn() } }

export const Empty: Story = { args: { tokens: [], emptyAction: newToken } }

const allTokens = many(42, (index) => ({
  id: `p${index}`,
  name: `script-${index + 1}`,
  hint: `pk_…${(1000 + index).toString(16)}`,
  capabilities: index % 3 === 0 ? ["screen", "input"] : ["widgets.read"],
  lastUsedAt: index % 4 === 0 ? null : now - index * 3 * minute * 60,
  expiresAt: now + (index + 1) * day,
}))

function Paged() {
  const [page, setPage] = useState(1)
  const pageSize = 8
  return (
    <TokenList
      tokens={allTokens.slice((page - 1) * pageSize, page * pageSize)}
      capabilities={capabilities}
      now={now}
      onRevoke={fn()}
      paging={{ page, pageSize, total: allTokens.length, onPageChange: setPage }}
    />
  )
}

export const ManyPaged: Story = { render: () => <Paged /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={300}>
      <TokenList
        {...args}
        tokens={[
          {
            id: "l",
            name: text.unbroken,
            hint: text.unbroken,
            kind: text.long,
            scope: text.long,
            capabilities: ["input", text.unbroken, "screen", "vault.read", "skills.run"],
            lastUsedAt: now,
            expiresAt: now + day,
          },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TokenList
        {...args}
        tokens={[
          { id: "r", name: "أتمتة المنزل", capabilities: ["input"], scope: "كل الأجهزة", lastUsedAt: now - minute * 5 },
        ]}
        text={{ revoke: "إلغاء", risky: "خطر" }}
      />
    </div>
  ),
}

const ghostNewToken = (
  <Button size="sm" variant="ghost">
    <Plus aria-hidden />
    New token
  </Button>
)

export const Table: Story = {
  args: { layout: "table", title: "MCP clients", action: ghostNewToken },
}

export const TableRevoking: Story = { args: { layout: "table", revokingId: "t2" } }

export const TableRevokeLocked: Story = {
  args: {
    layout: "table",
    tokens: [{ ...tokens[0], id: "x", name: "built-in", capabilities: [], revokeDisabledReason: "Popcan uses it" }],
  },
}

export const TableEmpty: Story = {
  args: { layout: "table", title: "MCP clients", action: ghostNewToken, tokens: [], emptyAction: newToken },
}

export const TableLoading: Story = { args: { layout: "table", title: "MCP clients", loading: true } }

export const TableLongText: Story = {
  render: (args) => (
    <Narrow width={320}>
      <TokenList
        {...args}
        layout="table"
        title={text.long}
        action={ghostNewToken}
        tokens={[
          {
            id: "l",
            name: text.unbroken,
            scope: text.long,
            capabilities: ["input", "screen", "vault.read", "skills.run"],
            lastUsedAt: now,
            expiresAt: now - day,
          },
        ]}
      />
    </Narrow>
  ),
}

export const TableRightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TokenList
        {...args}
        layout="table"
        title="عملاء MCP"
        tokens={[
          { id: "r", name: "سطح المكتب", capabilities: ["screen"], scope: "كل الأجهزة", lastUsedAt: now - minute * 2 },
        ]}
        text={{ revoke: "إلغاء", client: "العميل", can: "يستطيع", devices: "الأجهزة", lastUsedColumn: "آخر استخدام" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TokenList {...args} tokens={tokens.slice(0, 2)} />
    </LookGrid>
  ),
}
