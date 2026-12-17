import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ApkCompare, ApkDrop, type ApkCompareProps } from "./apk-file"

const installed = {
  version: "1.4",
  size: "34 MB",
  signer: "Example Works",
  packageName: "com.example.shiftly",
  made: "2 Nov 2026",
}
const file = { ...installed, version: "1.5", size: "35 MB", made: "12 Dec 2026" }

const meta = {
  title: "Components/Apps/ApkFile",
  component: ApkCompare,
  args: {
    app: "Shiftly",
    fileName: "shiftly-1.5.apk",
    verdict: "replace",
    installed,
    file,
    newPermissions: [],
    onConfirm: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof ApkCompare>

export default meta
type Story = StoryObj<typeof meta>

const verdicts: Partial<ApkCompareProps>[] = [
  { verdict: "replace", newPermissions: ["Camera"] },
  { verdict: "older", fileName: "shiftly-1.3.apk", file: { ...installed, version: "1.3", made: "1 Sep 2026" } },
  { verdict: "signer", fileName: "shiftly-1.5-fixed.apk", file: { ...file, signer: "Unknown Person" } },
  { verdict: "package", fileName: "other.apk", file: { ...file, packageName: "org.example.other" } },
  {
    verdict: "unfit",
    fileName: "shiftly-tv.apk",
    installed: undefined,
    file: { version: "2.0", size: "61 MB", packageName: "com.example.shiftly" },
    newPermissions: undefined,
  },
  {
    app: "Trailmap",
    verdict: "new",
    fileName: "trailmap-2.0.apk",
    installed: undefined,
    file: { version: "2.0", size: "61 MB", signer: "Trailmap Team", packageName: "com.example.trailmap" },
    newPermissions: ["Place", "Files"],
  },
  { verdict: "unreadable", fileName: "half.apk", file: undefined, newPermissions: undefined },
]

export const CanReplace: Story = {}

export const AllVerdicts: Story = {
  render: (args) => (
    <div className="grid gap-10">
      {verdicts.map((props) => (
        <ApkCompare key={props.verdict} {...args} {...props} />
      ))}
    </div>
  ),
}

export const Replacing: Story = { args: { pending: true } }

export const Failed: Story = { args: { error: "Android refused the file: not enough space." } }

export const FewFacts: Story = {
  args: { file: { version: "1.5" }, installed: { version: "1.4", signer: "Example Works" }, newPermissions: undefined },
}

export const Many: Story = { args: { newPermissions: many(40, (index) => `Permission ${index + 1}`) } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={300}>
      <ApkCompare
        {...args}
        app={text.long}
        fileName={`${text.unbroken}.apk`}
        file={{ version: text.unbroken, signer: text.long, packageName: text.unbroken }}
      />
    </Narrow>
  ),
}

export const Drop: Story = { render: () => <ApkDrop onFile={fn()} /> }

export const DropReading: Story = {
  render: () => (
    <ApkDrop onFile={fn()} upload={{ name: "trailmap-2.0.apk", size: 64_000_000, progress: 0.45 }} onCancel={fn()} />
  ),
}

export const DropReadingBundle: Story = {
  render: () => (
    <ApkDrop onFile={fn()} upload={{ name: "trailmap-2.0.xapk", size: 264_000_000, progress: 0.1 }} onCancel={fn()} />
  ),
}

export const DropFailed: Story = {
  render: () => (
    <ApkDrop
      onFile={fn()}
      upload={{ name: "trailmap-2.0.apk", error: "The connection broke" }}
      onRetry={fn()}
      onCancel={fn()}
    />
  ),
}

export const DropDisabled: Story = { render: () => <ApkDrop onFile={fn()} disabledReason="Start the phone first" /> }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-4">
      <ApkDrop onFile={fn()} />
      <ApkCompare {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ApkCompare {...args} />
    </LookGrid>
  ),
}
