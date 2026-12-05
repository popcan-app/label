import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { diffLines } from "../data-display/diff"
import type { PermissionItem } from "../permissions-delta"
import { SkillReview } from "./skill-review"

const before = `export default skill({
  name: "Greenleaf: activate promos",
  apps: ["com.example.greenleaf"],
}, async ({ device }) => {
  const promos = await ui.findAll({ text: "Activate" })
  for (const p of promos) await ui.tap(p)
})`

const after = `export default skill({
  name: "Greenleaf: activate promos",
  apps: ["com.example.greenleaf"],
}, async ({ device, notify }) => {
  const promos = await ui.findAll({ text: "Activate" })
  const free = promos.filter((p) => !p.text.includes("code"))
  for (const p of free) await ui.tap(p)
  await notify(\`Activated \${free.length} promos\`)
})`

const lines = diffLines(before, after).lines

const added: PermissionItem[] = [
  { id: "notify", label: "Send notifications", description: "Shows a message on your phone after a run" },
  { id: "vault", label: "Read vault items", description: "Reads greenleaf-login", risky: true },
]

const removed: PermissionItem[] = [{ id: "files", label: "Read files" }]

const unchanged: PermissionItem[] = [
  { id: "launch", label: "Launch apps" },
  { id: "tap", label: "Tap and type" },
]

const meta = {
  title: "Components/Skills/SkillReview",
  component: SkillReview,
  args: {
    title: "Skip promos that need a coupon code",
    file: "greenleaf/activate-promos.ts",
    lines,
    meta: "Agent · Today 14:05",
    description: "Promos with a code failed on every run, so the skill now taps only the free ones.",
    permissions: { added, removed, unchanged },
    onApprove: fn(),
    onReject: fn(),
  },
} satisfies Meta<typeof SkillReview>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoPermissionChanges: Story = { args: { permissions: { unchanged } } }

export const WithoutPermissions: Story = { args: { permissions: undefined } }

export const Approving: Story = { args: { approving: true } }

export const ApproveBlocked: Story = {
  args: { approveDisabledReason: "Fix the 2 type errors before applying this change." },
}

export const NoChanges: Story = { args: { lines: [], permissions: undefined } }

export const ReadOnly: Story = { args: { onApprove: undefined, onReject: undefined } }

export const ManyLines: Story = {
  args: {
    lines: diffLines("", many(300, (index) => `log.info("step ${index + 1}")`).join("\n")).lines,
    maxLines: 120,
  },
}

export const LongText: Story = {
  args: {
    title: `${text.long} ${text.long}`,
    file: `greenleaf/${text.unbroken}.ts`,
    description: `${text.long} ${text.unbroken}`,
  },
  render: (args) => (
    <Narrow width={300}>
      <SkillReview {...args} />
    </Narrow>
  ),
}

export const HostileText: Story = {
  args: {
    title: "<img src=x onerror=alert(1)>‮gnp.exe",
    lines: diffLines("", '<script>alert(1)</script>\n"‮txt.exe"').lines,
  },
}

export const RightToLeft: Story = {
  args: { title: "דלג על מבצעים שדורשים קוד קופון" },
  render: (args) => (
    <div dir="rtl">
      <SkillReview {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { description: undefined },
  render: (args) => (
    <LookGrid>
      <SkillReview {...args} />
    </LookGrid>
  ),
}
