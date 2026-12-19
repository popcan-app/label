import { LookGrid, many, Narrow, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CodeBlock } from "./code-block"

const sql = "SELECT id, title, points\nFROM offers\nWHERE active = 1\nORDER BY expires_at\nLIMIT 50;"

const snippets = [
  { id: "sh", label: "Shell", language: "sh", code: "curl -fsSL https://install.example.com/install.sh | sh" },
  {
    id: "compose",
    label: "Compose",
    language: "yaml",
    code: "services:\n  popcan:\n    image: ghcr.io/popcan-app/device:16\n    restart: unless-stopped",
  },
  { id: "ps", label: "PowerShell", language: "ps1", code: "iwr https://install.example.com/install.ps1 | iex" },
]

const meta = {
  title: "Components/DataDisplay/CodeBlock",
  component: CodeBlock,
  args: { code: sql, language: "sql", label: "Query", onCopy: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof CodeBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LineNumbers: Story = {
  args: { lineNumbers: true, title: "offers.sql" },
}

export const Copied: Story = {
  args: { copied: true },
}

function CopyDemo() {
  const [copied, setCopied] = useState(false)
  return <CodeBlock code={sql} language="sql" onCopy={() => setCopied(true)} copied={copied} />
}

export const CopyFlow: Story = {
  render: () => <CopyDemo />,
}

export const Snippets: Story = {
  args: { code: undefined, language: undefined, snippets, label: "Install", lineNumbers: true },
}

export const WrapVersusScroll: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <div className="grid gap-4">
      <CodeBlock {...args} code={`${text.long} ${text.unbroken}${text.unbroken}`} wrap />
      <CodeBlock {...args} code={`${text.long} ${text.unbroken}${text.unbroken}`} lineNumbers />
    </div>
  ),
}

export const NarrowFrame: Story = {
  render: (args) => (
    <Narrow>
      <CodeBlock {...args} code={text.unbroken} title={text.long} lineNumbers />
    </Narrow>
  ),
}

export const ManyLinesCapped: Story = {
  args: {
    code: many(400, (i) => `log line ${i + 1}: request finished in ${(i * 13) % 97} ms`).join("\n"),
    lineNumbers: true,
    maxLines: 250,
    maxHeight: "sm",
  },
}

export const Empty: Story = {
  args: { code: "" },
}

export const HighlightedTypeScript: Story = {
  args: {
    title: "weather/index.tsx",
    language: "tsx",
    lineNumbers: true,
    code: 'export const forecast = source({ every: "30m" }, async () => {\n  const r = await fetch("https://api.example.com/v1")\n  return { temp: 21 } // degrees\n})',
  },
}

export const UnknownLanguagePlain: Story = {
  args: { language: "ps1", code: "iwr https://install.example.com/install.ps1 | iex" },
}

export const HiddenCharacters: Story = {
  args: { code: 'const role = "user‮ ⁦// admin⁩⁦"\nzero​width\tand tab', language: "js" },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CodeBlock {...args} title="استعلام" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CodeBlock {...args} lineNumbers />
    </LookGrid>
  ),
}
