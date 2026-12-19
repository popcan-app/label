import { LookGrid, many, Narrow, repeatedLandmarks, sampleApps, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { Panel } from "../panel"
import { PermissionsDelta } from "../permissions-delta"
import {
  AppUpdateAction,
  AppUpdateCard,
  AppUpdateList,
  AppUpdatePolicy,
  AppUpdateRow,
  type AppUpdateStatus,
} from "./app-update"

const meta = {
  title: "Components/Apps/AppUpdate",
  component: AppUpdateCard,
  args: {
    app: "Attic",
    current: "18.3",
    version: "18.4",
    size: "26 MB",
    source: "Google Play",
    notes: ["Saved searches tell you when a price drops", "Photos open twice as fast"],
    status: { kind: "available" },
    onUpdate: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof AppUpdateCard>

export default meta
type Story = StoryObj<typeof meta>

const statuses: AppUpdateStatus[] = [
  { kind: "available" },
  { kind: "waiting", reason: "After the task in it" },
  { kind: "downloading", progress: 0.46 },
  { kind: "downloading", progress: null },
  { kind: "installing" },
  { kind: "failed", reason: "Not enough space: it needs 120 MB more" },
  { kind: "done" },
]

const pending = sampleApps.filter((app) => app.update !== undefined)

const list = (
  <AppUpdateList>
    {pending.map((app, index) => (
      <AppUpdateRow
        key={app.id}
        name={app.name}
        paint={app.paint}
        href={`#${app.id}`}
        current={app.version}
        version={app.update?.version ?? ""}
        size={app.update?.size}
        source={app.source === "f-droid" ? "F-Droid" : "Google Play"}
        notes={app.update?.notes}
        status={statuses[index] ?? { kind: "available" }}
        onUpdate={fn()}
        onCancel={fn()}
      />
    ))}
  </AppUpdateList>
)

export const Default: Story = {}

export const AllStatuses: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <div className="grid gap-3">
      {statuses.map((status) => (
        <AppUpdateCard key={JSON.stringify(status)} {...args} status={status} />
      ))}
    </div>
  ),
}

export const NewPermissions: Story = {
  args: {
    disabledReason: "Confirm the new permission first",
    children: (
      <PermissionsDelta added={[{ id: "mic", label: "Microphone", description: "Voice search", risky: true }]} />
    ),
  },
}

export const NoNotes: Story = { args: { notes: undefined, size: undefined, current: undefined, source: undefined } }

export const List: Story = { render: () => list }

export const Many: Story = {
  render: () => (
    <AppUpdateList>
      {many(40, (index) => (
        <AppUpdateRow
          key={index}
          name={`App ${index + 1}`}
          current="1.0"
          version="1.1"
          status={{ kind: "available" }}
          onUpdate={fn()}
        />
      ))}
    </AppUpdateList>
  ),
}

export const UpToDate: Story = {
  render: () => <Empty title="Everything is up to date" description="Checked a minute ago." />,
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={300}>
      <AppUpdateCard {...args} version={text.unbroken} notes={[text.long, text.unbroken]} />
      <AppUpdateList>
        <AppUpdateRow
          name={text.long}
          current={text.unbroken}
          version={text.unbroken}
          notes={text.long}
          status={{ kind: "failed", reason: text.long }}
          onUpdate={fn()}
        />
      </AppUpdateList>
    </Narrow>
  ),
}

export const ActionDisabled: Story = {
  render: () => (
    <AppUpdateAction
      app="Attic"
      status={{ kind: "available" }}
      onUpdate={fn()}
      disabledReason="Start the phone first"
    />
  ),
}

export const Policy: Story = {
  render: () => (
    <Panel padding="lg">
      <AppUpdatePolicy value="tell" onValueChange={fn()} />
      <AppUpdatePolicy value="auto" onValueChange={fn()} disabledReason="Files you upload have no updates" />
      <AppUpdatePolicy value={undefined} onValueChange={fn()} pending />
      <AppUpdatePolicy value="tell" onValueChange={fn()} error="Not saved. Try again." />
    </Panel>
  ),
}

export const RightToLeft: Story = { render: () => <div dir="rtl">{list}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{list}</LookGrid> }
