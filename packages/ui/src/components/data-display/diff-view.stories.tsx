import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { diffLines } from "./diff"
import { DiffView, type DiffViewMode } from "./diff-view"

const before =
  "[Interface]\nAddress = 192.0.2.2/32\nDNS = 192.0.2.1\n\n[Peer]\nEndpoint = vpn.example.net:51820\nAllowedIPs = 0.0.0.0/0"
const after =
  "[Interface]\nAddress = 192.0.2.2/32\nDNS = 192.0.2.53\nMTU = 1380\n\n[Peer]\nEndpoint = vpn.example.org:51820\nAllowedIPs = 0.0.0.0/0"

const meta = {
  title: "Components/DataDisplay/DiffView",
  component: DiffView,
  args: { label: "Config changes", title: "home.conf", lines: diffLines(before, after).lines },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof DiffView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SideBySide: Story = {
  args: { mode: "split" },
}

function LayoutSwitch(args: Story["args"]) {
  const [mode, setMode] = useState<DiffViewMode>("split")
  return <DiffView label="Config changes" lines={[]} {...args} mode={mode} onModeChange={setMode} />
}

export const LayoutSwitchFlow: Story = {
  render: (args) => <LayoutSwitch {...args} />,
}

export const LayoutSwitchUncontrolled: Story = {
  args: { defaultMode: "split", onModeChange: fn() },
}

export const WithoutWordMarks: Story = {
  args: { words: false },
}

export const SideBySideNarrow: Story = {
  render: (args) => (
    <Narrow>
      <DiffView {...args} mode="split" lines={diffLines(text.long, `${text.long} ${text.unbroken}`).lines} />
    </Narrow>
  ),
}

export const WithoutNumbers: Story = {
  args: { lineNumbers: false },
}

export const Scroll: Story = {
  args: { wrap: false, lines: diffLines(`a\n${text.unbroken}`, `a\n${text.unbroken}${text.unbroken}`).lines },
}

export const LongLinesNarrow: Story = {
  render: (args) => (
    <Narrow>
      <DiffView {...args} title={text.long} lines={diffLines(text.long, `${text.long}\n${text.unbroken}`).lines} />
    </Narrow>
  ),
}

export const ManyLinesCapped: Story = {
  args: {
    lines: diffLines("", many(300, (i) => `line ${i + 1}`).join("\n")).lines,
    maxLines: 100,
    maxHeight: "md",
  },
}

export const OverCapIsWholeReplace: Story = {
  args: {
    lines: diffLines(many(20, (i) => `old ${i}`).join("\n"), many(20, (i) => `new ${i}`).join("\n"), { maxLines: 5 })
      .lines,
  },
}

export const Empty: Story = {
  args: { lines: [] },
}

export const HiddenCharacters: Story = {
  args: { lines: diffLines("allow = false", "allow = false‮ // true").lines },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <DiffView {...args} title="التغييرات" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <DiffView {...args} />
      <DiffView {...args} mode="split" />
    </LookGrid>
  ),
}
