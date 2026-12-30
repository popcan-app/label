import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Decorator, Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CodeEditor, type CodeEditorProps } from "./code-editor"
import { problemsToDiagnostics, type CodePlace, type CursorPosition } from "./code-editor-model"
import type { CodeProblem } from "./code-model"

const source = `import { skill, ui, artifacts } from "@popcan/skill"

export interface Params {
  maxPromos: number
}

export default skill<Params, { done: number }>({
  name: "Greenleaf: activate promos",
  apps: ["com.example.greenleaf"],
  params: { maxPromos: 20 },
}, async ({ device, params, log }) => {
  await device.launch("com.example.greenleaf")
  const promos = await ui.findAll({ text: "Activate" })
  log.count("promos.found", promos.length)

  let done = 0
  for (const p of promos.slice(0, params.maxPromos)) {
    await ui.tap(p)
    done++
  }
  return { done }
})`

const settings = `{
  "name": "greenleaf",
  "entry": "activate-promos.ts",
  "schedule": { "cron": "0 8 * * *", "device": "any" },
  "capabilities": ["apps.launch", "ui.tap", "artifacts.write"],
  "retries": 2,
  "notify": true
}`

const notes = `# Greenleaf skills

Activates **every promotion** that does not need a coupon code. Selectors live in the \`selectors\` artifact so an agent can repair them when the Offers tab changes.`

const compose = `name: notes
services:
  web:
    image: example.org/notes:1.4
    environment:
      LOG_LEVEL: info # quiet by default
    volumes:
      - ./data:/data
      - ./files/app.conf:/etc/app.conf
    restart: unless-stopped
`

const fields: Record<string, string> = {
  image: "The program and its version.",
  environment: "Values the program reads when it starts.",
  volumes: "Folders and files the program sees.",
  restart: "What happens when the program ends.",
}

const wordAt = ({ text: all, offset }: CodePlace) => {
  const from = all.slice(0, offset).search(/[\w-]*$/)
  const to = offset + (/^[\w-]*/.exec(all.slice(offset))?.[0].length ?? 0)
  return { from, to, word: all.slice(from, to) }
}

const complete = (place: CodePlace) => ({
  from: wordAt(place).from,
  options: Object.entries(fields).map(([label, info]) => ({ label, info, apply: `${label}: ` })),
})

const help = (place: CodePlace) => {
  const { from, to, word } = wordAt(place)
  const says = Object.hasOwn(fields, word) ? fields[word] : undefined
  return says === undefined ? undefined : { from, to, title: word, text: says }
}

const files = {
  ini: "[server]\nport = 8080\n; quiet by default\nlevel = info\n\n[store]\npath = /data\n",
  toml: '# Settings\ntitle = "Notes"\n\n[server]\nport = 8080\nopen = false\n',
  shell: '#!/bin/sh\nset -eu\n\nif [ -n "$NAME" ]; then\n  echo "Hello $NAME"\nfi\n',
  nginx: "server {\n  listen 8080;\n  location / {\n    root /srv; # the page\n  }\n}\n",
  dockerfile: 'FROM alpine:3.25\nRUN apk add --no-cache curl\nCMD ["/bin/sh"]\n',
  xml: '<config>\n  <port secure="true">8080</port>\n  <!-- quiet -->\n</config>\n',
} as const

const problems: CodeProblem[] = [
  { id: "p1", line: 12, column: 26, severity: "error", message: "Property 'findAll' does not exist on type 'Ui'." },
  { id: "p2", line: 15, column: 7, severity: "warning", message: "'done' is reassigned but never read." },
  { id: "p3", line: 8, severity: "info", message: "Names show in the task list." },
]

const framed: Decorator = (Story, context) =>
  context.name === "All Looks" ? (
    Story()
  ) : (
    <div className="h-96 min-w-0 overflow-hidden rounded-xl shadow-card">{Story()}</div>
  )

const meta = {
  title: "Components/Skills/CodeEditor",
  component: CodeEditor,
  args: {
    ariaLabel: "Source of greenleaf/activate-promos.ts",
    value: source,
    language: "typescript",
    onChange: fn(),
    onSave: fn(),
    className: "h-full",
  },
  decorators: [framed],
} satisfies Meta<typeof CodeEditor>

export default meta
type Story = StoryObj<typeof meta>

function Controlled(props: CodeEditorProps) {
  const [value, setValue] = useState(props.value)
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 })
  return (
    <div className="flex h-full min-w-0 flex-col">
      <CodeEditor
        {...props}
        value={value}
        onChange={(next) => {
          setValue(next)
          props.onChange?.(next)
        }}
        onCursorChange={setCursor}
        className="min-h-0 flex-1"
      />
      <p className="border-t border-border px-3 py-1 text-2xs text-muted-foreground tabular-nums">
        Ln {cursor.line}, Col {cursor.column}
      </p>
    </div>
  )
}

export const TypeScriptSkill: Story = { render: (args) => <Controlled {...args} /> }

export const Json: Story = {
  args: { ariaLabel: "greenleaf/skill.json", value: settings, language: "json" },
  render: (args) => <Controlled {...args} />,
}

export const Markdown: Story = {
  args: { ariaLabel: "greenleaf/README.md", value: notes, language: "markdown" },
  render: (args) => <Controlled {...args} />,
}

export const Yaml: Story = {
  args: { ariaLabel: "compose.yaml", value: compose, language: "yaml", complete, help },
  render: (args) => <Controlled {...args} />,
}

export const CommonFiles: Story = {
  render: (args) => (
    <div className="grid gap-4 overflow-auto p-4">
      {Object.entries(files).map(([language, value]) => (
        <CodeEditor
          {...args}
          key={language}
          ariaLabel={language}
          language={language as keyof typeof files}
          value={value}
          className="h-40 rounded-lg"
        />
      ))}
    </div>
  ),
}

export const ReadOnly: Story = { args: { readOnly: true, onChange: undefined } }

export const Diagnostics: Story = {
  args: { diagnostics: problemsToDiagnostics(source, problems) },
  render: (args) => <Controlled {...args} />,
}

export const Empty: Story = {
  args: { value: "", placeholder: "Write a skill: export default skill({ … })" },
  render: (args) => <Controlled {...args} />,
}

export const NoLineNumbers: Story = { args: { lineNumbers: false } }

export const VeryLongLine: Story = {
  args: { value: `const id = "${text.unbroken}"\n// ${text.long} ${text.long}` },
  render: (args) => (
    <Narrow width={260}>
      <Controlled {...args} />
    </Narrow>
  ),
}

export const Wrapped: Story = {
  args: { value: `// ${text.long} ${text.long}\nconst id = "${text.unbroken}"`, wrap: true },
  render: (args) => (
    <Narrow width={260}>
      <Controlled {...args} />
    </Narrow>
  ),
}

export const HugeFile: Story = {
  args: {
    value: many(10_000, (index) => `log.info("line ${index + 1}", { step: ${index % 7} })`).join("\n"),
  },
  render: (args) => <Controlled {...args} />,
}

export const OverLimit: Story = {
  args: { value: many(400, (index) => `log.info("line ${index + 1}")`).join("\n"), maxLength: 4000 },
}

export const HostileText: Story = {
  args: { value: '<img src=x onerror=alert(1)>\n"‮txt.exe"\n\u0007\u0000 control\n<script>alert(1)</script>' },
}

export const RightToLeft: Story = {
  args: { diagnostics: problemsToDiagnostics(source, problems) },
  render: (args) => (
    <div dir="rtl" className="h-full">
      <Controlled {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: {
    value: source.split("\n").slice(0, 8).join("\n"),
    diagnostics: problemsToDiagnostics(source, problems.slice(2)),
    className: "h-48",
  },
  render: (args) => (
    <LookGrid>
      <CodeEditor {...args} />
    </LookGrid>
  ),
}
