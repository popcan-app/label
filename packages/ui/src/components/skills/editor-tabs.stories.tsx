import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Play } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { EditorTabs, type EditorTab } from "./editor-tabs"

const tabs: EditorTab[] = [
  {
    id: "greenleaf/activate-promos.ts",
    label: "activate-promos.ts",
    title: "greenleaf/activate-promos.ts",
    dirty: true,
  },
  { id: "greenleaf/budget.ts", label: "budget.ts", title: "greenleaf/budget.ts" },
  { id: "lib/retry.ts", label: "retry.ts", title: "lib/retry.ts" },
]

const runAction = (
  <Button variant="agent" size="sm" onClick={fn()}>
    <Play aria-hidden />
    <span className="truncate">Run on Pixel-ish</span>
  </Button>
)

const meta = {
  title: "Components/Skills/EditorTabs",
  component: EditorTabs,
  args: { label: "Open files", tabs, value: tabs[0]?.id, onValueChange: fn(), onClose: fn() },
} satisfies Meta<typeof EditorTabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = { args: { actions: runAction } }

function EditorTabsDemo() {
  const [open, setOpen] = useState(tabs)
  const [value, setValue] = useState(tabs[0]?.id)
  return (
    <EditorTabs
      label="Open files"
      tabs={open}
      value={value}
      onValueChange={setValue}
      onClose={(id) => {
        const rest = open.filter((tab) => tab.id !== id)
        setOpen(rest)
        if (id === value) setValue(rest[0]?.id)
      }}
    />
  )
}

export const Interactive: Story = { render: () => <EditorTabsDemo /> }

export const NotClosable: Story = { args: { onClose: undefined } }

export const Empty: Story = { args: { tabs: [], value: undefined } }

const overflow = many(14, (index) => ({ id: `f${index}`, label: `skill-${index + 1}.ts`, dirty: index % 4 === 0 }))

export const Overflow: Story = {
  args: { tabs: overflow, value: "f9" },
  render: (args) => (
    <div className="w-[min(36rem,100%)]">
      <EditorTabs {...args} />
    </div>
  ),
}

const longTabs = [
  { id: "long", label: text.long, dirty: true },
  { id: "id", label: `${text.unbroken}.ts` },
]

export const LongNames: Story = {
  args: { tabs: longTabs, value: "id" },
  render: (args) => (
    <Narrow width={260}>
      <EditorTabs {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    tabs: [
      { id: "a", label: "تفعيل.ts", dirty: true },
      { id: "b", label: "الميزانية.ts" },
    ],
    value: "a",
  },
  render: (args) => (
    <div dir="rtl">
      <EditorTabs {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <EditorTabs {...args} />
    </LookGrid>
  ),
}
