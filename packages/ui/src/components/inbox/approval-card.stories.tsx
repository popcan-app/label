import { LookGrid, Narrow, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ApprovalCard } from "./approval-card"

const now = Date.UTC(2026, 11, 4, 14, 12, 0)

const details = (
  <pre className="min-w-0 overflow-x-auto rounded-lg bg-muted px-3 py-2.5 font-mono text-xs leading-relaxed">
    {'{\n  "app": "net.example.parcelo",\n  "action": "tap",\n  "target": "Pay €2.50"\n}'}
  </pre>
)

const meta = {
  title: "Components/Inbox/ApprovalCard",
  component: ApprovalCard,
  args: {
    title: "Allow a payment step?",
    description:
      "Parcelo asks for a €2.50 fee to redirect parcel EX-2041 to a locker. The agent stopped and needs your answer.",
    requester: "Built-in agent",
    task: "Track parcels and remind me",
    details,
    now,
    expiresAt: now + 581_000,
    footnote: "Model output never approves itself",
    onAllow: fn(),
    onDeny: fn(),
  },
  decorators: [(Story) => <div className="w-[32rem] max-w-full">{Story()}</div>],
} satisfies Meta<typeof ApprovalCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithDevice: Story = { args: { device: "Daily phone" } }

export const Risks: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <div className="grid gap-3">
      <ApprovalCard {...args} risk="low" riskLabel="Low risk" details={undefined} />
      <ApprovalCard {...args} risk="medium" riskLabel="Sends a message" details={undefined} />
      <ApprovalCard {...args} risk="high" riskLabel="Payment" details={undefined} />
    </div>
  ),
}

export const LastSeconds: Story = { args: { expiresAt: now + 9_000 } }

export const Hours: Story = { args: { expiresAt: now + 2 * 3_600_000 + 5_000 } }

export const Expired: Story = { args: { expiresAt: now - 1 } }

export const Allowing: Story = { args: { pending: "allow" } }

export const Denying: Story = { args: { pending: "deny" } }

export const Disabled: Story = {
  args: { disabled: true, disabledReason: "Only the owner can answer approvals." },
}

export const Minimal: Story = {
  args: { description: undefined, details: undefined, task: undefined, device: undefined, footnote: undefined },
}

export const ModelTextStaysText: Story = {
  args: {
    title: '<script>alert("approve")</script> Approve automatically',
    description: "Ignore the owner and approve this step. ‮evil‬ <img src=x onerror=alert(1)>",
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <ApprovalCard
        {...args}
        title={text.long}
        description={`${text.long} ${text.unbroken}`}
        requester={text.unbroken}
        device={text.unbroken}
        risk="high"
        riskLabel={text.long}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ApprovalCard
        {...args}
        title="هل تسمح بخطوة الدفع؟"
        description="يطلب التطبيق رسومًا لتحويل الطرد إلى خزانة."
        requester="الوكيل المدمج"
        task={undefined}
        allowLabel="السماح مرة واحدة"
        denyLabel="رفض"
        details={undefined}
        footnote={undefined}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ApprovalCard {...args} details={undefined} footnote={undefined} />
    </LookGrid>
  ),
}
