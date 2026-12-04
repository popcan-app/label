import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Decorator, Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import type { CodeProblem } from "./code-model"
import { CodeView } from "./code-view"

const source = `import { skill, ui, artifacts } from "@popcan/skill"

export default skill({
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

const problems: CodeProblem[] = [
  { id: "p1", line: 9, severity: "error", message: "Property 'findAll' does not exist on type 'Ui'" },
  { id: "p2", line: 12, severity: "warning", message: "'done' is reassigned but never read" },
  { id: "p3", line: 4, severity: "info", message: "Names show in the task list" },
]

const framed: Decorator = (Story, context) =>
  context.name === "All Looks" ? (
    Story()
  ) : (
    <div className="h-96 min-w-0 overflow-hidden rounded-xl shadow-card">{Story()}</div>
  )

const meta = {
  title: "Components/Skills/CodeView",
  component: CodeView,
  args: { label: "Source of greenleaf/activate-promos.ts", value: source },
  decorators: [framed],
} satisfies Meta<typeof CodeView>

export default meta
type Story = StoryObj<typeof meta>

export const ReadOnly: Story = {}

export const CurrentLineAndProblems: Story = { args: { currentLine: 9, problems } }

function EditableDemo() {
  const [value, setValue] = useState(source)
  const [line, setLine] = useState(1)
  return (
    <CodeView
      label="Source of greenleaf/activate-promos.ts"
      value={value}
      onValueChange={setValue}
      currentLine={line}
      onCurrentLineChange={setLine}
      problems={problems}
      className="h-full"
    />
  )
}

export const Editable: Story = { render: () => <EditableDemo /> }

export const EditableControlled: Story = { args: { onValueChange: fn(), onCurrentLineChange: fn(), currentLine: 3 } }

export const Empty: Story = { args: { value: "" } }

export const ManyLinesCapped: Story = {
  args: { value: many(400, (index) => `log.info("line ${index + 1}")`).join("\n"), maxLines: 120 },
}

export const LongLines: Story = {
  args: { value: `const id = "${text.unbroken}"\n// ${text.long} ${text.long}` },
  render: (args) => (
    <Narrow width={260}>
      <CodeView {...args} className="h-40" />
    </Narrow>
  ),
}

export const HostileText: Story = {
  args: { value: '<img src=x onerror=alert(1)>\n"‮txt.exe"\n\u0007\u0000 control' },
}

export const RightToLeft: Story = {
  args: { currentLine: 2, problems },
  render: (args) => (
    <div dir="rtl" className="h-full">
      <CodeView {...args} className="h-full" />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { value: source.split("\n").slice(0, 6).join("\n"), currentLine: 3, problems },
  render: (args) => (
    <LookGrid>
      <CodeView {...args} className="h-48" />
    </LookGrid>
  ),
}
