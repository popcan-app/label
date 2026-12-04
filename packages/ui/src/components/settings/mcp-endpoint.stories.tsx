import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { McpEndpoint } from "./mcp-endpoint"

const url = "https://popcan.example.com/mcp"

const snippets = [
  {
    id: "desktop",
    label: "Desktop app",
    language: "json",
    code: `{\n  "mcpServers": {\n    "popcan": { "url": "${url}" }\n  }\n}`,
  },
  { id: "cli", label: "Command line", language: "sh", code: `mcp add --transport http popcan ${url}` },
  { id: "editor", label: "Code editor", code: `Add a remote MCP server named popcan at ${url}` },
]

const meta = {
  title: "Components/Settings/McpEndpoint",
  component: McpEndpoint,
  args: {
    url,
    title: "MCP endpoint",
    description: "Clients sign in with OAuth and get only the capabilities you grant.",
    snippets,
    onCopyUrl: fn(),
    onCopySnippet: fn(),
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof McpEndpoint>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Copied: Story = { args: { urlCopied: true, snippetCopied: true } }

export const OneSnippet: Story = { args: { snippets: snippets.slice(1, 2) } }

export const NoSnippets: Story = { args: { snippets: [], title: undefined, description: undefined } }

function CopyDemo() {
  const [copied, setCopied] = useState(false)
  return <McpEndpoint url={url} snippets={snippets} onCopyUrl={() => setCopied(true)} urlCopied={copied} />
}

export const Interactive: Story = { render: () => <CopyDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <McpEndpoint
        {...args}
        url={`https://${text.unbroken}.example.com/mcp`}
        title={text.long}
        description={text.long}
        snippets={[{ id: "a", label: text.long, code: `${text.unbroken} ${text.long}` }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <McpEndpoint {...args} title="نقطة MCP" description="يحصل العملاء على الصلاحيات التي تمنحها فقط." />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <McpEndpoint {...args} snippets={snippets.slice(0, 2)} />
    </LookGrid>
  ),
}
