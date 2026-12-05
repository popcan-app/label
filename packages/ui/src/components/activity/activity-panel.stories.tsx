import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { AppIcon } from "../launcher/app-icon"
import { ActivityPanel, ActivitySection } from "./activity-panel"
import { QueueRow, ScheduleRow } from "./activity-row"
import { LiveRunCard, type LiveRunStep } from "./live-run-card"
import { LiveRunStack } from "./live-run-stack"
import { SupportBanner } from "./support-banner"
import { UpdateCard } from "./update-card"

const steps: LiveRunStep[] = [
  { id: "1", label: "Opening Greenleaf Market", detail: "launch app=Greenleaf" },
  { id: "2", label: "Found 7 promotions on Offers", detail: 'tap text="Offers"' },
  { id: "3", label: "Activating ‘Double points on dairy’", detail: "tap id=promo_dairy" },
]

const icons = {
  greenleaf: <AppIcon name="Greenleaf Market" color="green" size="sm" />,
  parcelo: <AppIcon name="Parcelo" color="amber" size="sm" />,
  bankly: <AppIcon name="Bankly" color="teal" size="sm" />,
  notes: <AppIcon name="Notewise" color="yellow" size="sm" />,
  shop: <AppIcon name="Test Shop" color="violet" size="sm" />,
}

const preview = (
  <>
    {icons.parcelo}
    {icons.bankly}
  </>
)

const lives = (
  <LiveRunStack preview={preview}>
    <LiveRunCard
      skill="Greenleaf: activate promos"
      agent="Claude via MCP"
      device="Pixel-ish 6.1″"
      app={{ name: "Greenleaf Market", icon: icons.greenleaf }}
      steps={steps}
      totalSteps={7}
      onWatch={fn()}
    />
    <LiveRunCard
      skill="Parcelo: track parcels"
      agent="Built-in agent"
      device="Daily"
      app={{ name: "Parcelo", icon: icons.parcelo }}
      steps={steps.slice(0, 1)}
      totalSteps={6}
      onWatch={fn()}
    />
    <LiveRunCard
      skill="Bankly: monthly statement"
      agent="Built-in agent"
      device="Tablet 11″"
      app={{ name: "Bankly", icon: icons.bankly }}
      steps={steps.slice(0, 2)}
      totalSteps={6}
      onWatch={fn()}
    />
  </LiveRunStack>
)

const upNext = (
  <ActivitySection label="Up next">
    <QueueRow icon={icons.notes} label="Notewise: weekly digest" description="Tablet 11″" position="next" />
    <QueueRow icon={icons.shop} label="Test Shop: smoke test 0.9.0" description="Pixel-ish 6.1″" position="2nd" />
    <ScheduleRow label="Daily backup" description="All devices" time="18:00" />
    <ScheduleRow label="Update to image 16.2" description="Lab server" time="Tomorrow 04:00" />
  </ActivitySection>
)

const update = (
  <UpdateCard
    kind="portal"
    title="Portal 2.4 is available"
    subtitle="Smoother streams, new looks"
    onDismiss={fn()}
    className="mt-2"
  />
)

const support = (
  <SupportBanner
    title="Support Popcan"
    description="Free, open and ad-free."
    actionLabel="Support"
    actionHref="#support"
    onDismiss={fn()}
  />
)

const meta = {
  title: "Components/Activity/ActivityPanel",
  component: ActivityPanel,
  args: { counts: { live: 3, queued: 2, scheduled: 2 }, onOpenChange: fn() },
  decorators: [
    (Story) => <div className="max-h-[32rem] w-64 overflow-y-auto rounded-xl bg-sidebar px-2 pb-2">{Story()}</div>,
  ],
} satisfies Meta<typeof ActivityPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <ActivityPanel {...args}>
      {lives}
      {upNext}
      {update}
      <div className="mt-2">{support}</div>
    </ActivityPanel>
  ),
}

export const Collapsible: Story = {
  args: { collapsible: true },
  render: (args) => <ActivityPanel {...args}>{lives}</ActivityPanel>,
}

export const Collapsed: Story = {
  args: { collapsible: true, defaultOpen: false },
  render: (args) => <ActivityPanel {...args}>{lives}</ActivityPanel>,
}

export const Empty: Story = {
  args: { counts: { live: 0, queued: 0, scheduled: 0 }, emptyDescription: "Tasks and agent runs show up here." },
}

export const EmptyWithUpdate: Story = {
  args: { counts: { live: 0, queued: 0, scheduled: 0 } },
  render: (args) => <ActivityPanel {...args}>{update}</ActivityPanel>,
}

export const ManyQueued: Story = {
  args: { counts: { live: 0, queued: 40, scheduled: 0 } },
  render: (args) => (
    <ActivityPanel {...args}>
      <ActivitySection label="Up next" maxItems={5} onShowAll={fn()}>
        {many(40, (index) => (
          <QueueRow key={index} icon={icons.notes} label={`Queued task ${index + 1}`} position={`#${index + 1}`} />
        ))}
      </ActivitySection>
    </ActivityPanel>
  ),
}

export const LongText: Story = {
  args: { counts: { live: 1234, queued: 56789, scheduled: 1 }, title: text.long },
  render: (args) => (
    <Narrow width={200}>
      <ActivityPanel {...args}>
        <ActivitySection label={text.unbroken}>
          <QueueRow label={text.unbroken} description={text.long} position={text.long} />
        </ActivitySection>
      </ActivityPanel>
    </Narrow>
  ),
}

const rtlLabels = { live: "مباشر", queued: "في الانتظار", scheduled: "مجدول" }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ActivityPanel {...args} title="النشاط" summaryLabels={rtlLabels}>
        {upNext}
      </ActivityPanel>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ActivityPanel {...args}>
        {lives}
        {upNext}
      </ActivityPanel>
    </LookGrid>
  ),
}
