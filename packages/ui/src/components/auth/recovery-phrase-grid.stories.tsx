import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { RecoveryPhraseGrid } from "./recovery-phrase-grid"

const words12 = [
  "ample",
  "birch",
  "cobalt",
  "dune",
  "ember",
  "fable",
  "gravel",
  "harbor",
  "inlet",
  "juniper",
  "kestrel",
  "lumen",
]
const words24 = [
  ...words12,
  "meadow",
  "nectar",
  "orbit",
  "pebble",
  "quartz",
  "ripple",
  "saffron",
  "tundra",
  "umber",
  "velvet",
  "willow",
  "zephyr",
]

const meta = {
  title: "Components/Auth/RecoveryPhraseGrid",
  component: RecoveryPhraseGrid,
  args: { words: words12, onCopy: fn(), onPrint: fn(), saved: false, onSavedChange: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof RecoveryPhraseGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Twelve: Story = {}

export const TwentyFourWords: Story = { args: { words: words24, wordCount: 24 } }

export const TwentyFourWhereTwelveExpected: Story = { args: { words: words24 } }

export const Copied: Story = { args: { copied: true } }

export const Saved: Story = { args: { saved: true } }

export const ReadOnly: Story = { args: { onCopy: undefined, onPrint: undefined, onSavedChange: undefined } }

export const WrongLength: Story = { args: { words: words12.slice(0, 7) } }

export const Empty: Story = { args: { words: [] } }

function InteractiveDemo() {
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  return (
    <div className="grid gap-3">
      <RecoveryPhraseGrid
        words={words12}
        copied={copied}
        onCopy={() => setCopied(true)}
        onPrint={fn()}
        saved={saved}
        onSavedChange={setSaved}
      />
      <p className="text-xs text-muted-foreground">{saved ? "Continue is enabled" : "Tick the box to continue"}</p>
    </div>
  )
}

export const Interactive: Story = { render: () => <InteractiveDemo /> }

export const LongWords: Story = {
  args: { words: [text.unbroken, ...words12.slice(1)], savedLabel: text.long },
  render: (args) => (
    <Narrow width={220}>
      <RecoveryPhraseGrid {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RecoveryPhraseGrid {...args} savedLabel="حفظت هذه الكلمات في مكان آمن" copyLabel="نسخ" printLabel="طباعة" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <RecoveryPhraseGrid {...args} />
    </LookGrid>
  ),
}
