import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CodeHighlight } from "./code-highlight"

const widget = `export default defineWidget({
  title: "Weather now",
  sizes: ["s", "m"],
  render() {
    const { data } = useSource(forecast) // stored by the source
    return <Face big={\`\${data?.temp ?? 0}°\`} label="Now" />
  },
})`

const meta = {
  title: "Components/DataDisplay/CodeHighlight",
  component: CodeHighlight,
  args: { code: widget, language: "tsx" },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
  render: (args) => (
    <pre className="rounded-lg bg-surface-2 p-3 text-xs/5 whitespace-pre-wrap [overflow-wrap:anywhere]">
      <CodeHighlight {...args} />
    </pre>
  ),
} satisfies Meta<typeof CodeHighlight>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sql: Story = {
  args: { code: "select count(*) n\nfrom docs\nwhere code is not null and at > 1700000000 -- recent", language: "sql" },
}

export const Shell: Story = {
  args: { code: 'curl -fsSL https://install.example.com/install.sh | sh # install\necho "done"', language: "sh" },
}

export const Python: Story = {
  args: { code: "def total(items):\n    return sum(i['price'] for i in items)  # euros", language: "python" },
}

export const Go: Story = {
  args: { code: 'package main\n\nfunc main() {\n\tfmt.Println("hello", 42)\n}', language: "go" },
}

export const Yaml: Story = {
  args: { code: "services:\n  popcan:\n    image: ghcr.io/popcan-app/device:16\n    restart: true", language: "yaml" },
}

export const Css: Story = {
  args: { code: ".card {\n  padding: 4px;\n  color: inherit;\n}", language: "css" },
}

export const Json: Story = {
  args: { code: '{\n  "title": "Documents",\n  "count": 3,\n  "ok": true\n}', language: "json" },
}

export const UnknownLanguageIsPlain: Story = {
  args: { code: "++[>+<-]", language: "brainfuck" },
}

export const HiddenCharacters: Story = {
  args: { code: "const allow = false‮ // true", language: "ts" },
}

export const LongLineNarrow: Story = {
  render: (args) => (
    <Narrow>
      <pre className="rounded-lg bg-surface-2 p-3 text-xs/5 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <CodeHighlight {...args} code={`const id = "${text.unbroken}${text.unbroken}"`} language="ts" />
      </pre>
    </Narrow>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <pre className="rounded-lg bg-surface-2 p-3 text-xs/5 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <CodeHighlight {...args} />
      </pre>
    </LookGrid>
  ),
}
