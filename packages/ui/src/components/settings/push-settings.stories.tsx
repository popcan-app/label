import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { PushSettings, type PushGroup } from "./push-settings"

const groups: PushGroup[] = [
  {
    id: "deliver",
    title: "Deliver to",
    items: [
      { id: "browser", label: "Browser push", description: "This browser", checked: true, needsPermission: true },
      { id: "phone", label: "Phone push", description: "Popcan on a phone", checked: true },
      { id: "email", label: "Email", description: "owner@example.com", checked: false },
      { id: "bot", label: "Messenger bot", checked: false, disabled: true, disabledReason: "Connect a bot first" },
    ],
  },
  {
    id: "what",
    title: "What reaches you",
    items: [
      { id: "approvals", label: "Agent needs approval", checked: true },
      { id: "failures", label: "Failed tasks and backups", checked: true },
      { id: "achievements", label: "Achievements", checked: false },
    ],
  },
]

const meta = {
  title: "Components/Settings/PushSettings",
  component: PushSettings,
  args: { groups, onCheckedChange: fn(), onRequestPermission: fn() },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof PushSettings>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AskPermission: Story = { args: { permission: "default" } }

export const Requesting: Story = { args: { permission: "default", requesting: true } }

export const Denied: Story = { args: { permission: "denied" } }

export const Unsupported: Story = { args: { permission: "unsupported" } }

export const Empty: Story = { args: { groups: [] } }

export const ManyItems: Story = {
  args: {
    groups: [
      {
        id: "m",
        title: "Apps",
        items: many(30, (index) => ({ id: `a${index}`, label: `App ${index + 1}`, checked: index % 2 === 0 })),
      },
    ],
  },
}

function Controlled() {
  const [state, setState] = useState<Record<string, boolean>>({ browser: true, email: false })
  const live: PushGroup[] = [
    {
      id: "deliver",
      title: "Deliver to",
      items: [
        { id: "browser", label: "Browser push", checked: state.browser ?? false },
        { id: "email", label: "Email", checked: state.email ?? false },
      ],
    },
  ]
  return <PushSettings groups={live} onCheckedChange={(id, checked) => setState({ ...state, [id]: checked })} />
}

export const Interactive: Story = { render: () => <Controlled /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <PushSettings
        {...args}
        permission="denied"
        groups={[
          {
            id: "l",
            title: text.long,
            items: [{ id: "x", label: text.unbroken, description: text.long, checked: true }],
          },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PushSettings
        {...args}
        groups={[{ id: "r", title: "التسليم", items: [{ id: "b", label: "إشعارات المتصفح", checked: true }] }]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PushSettings {...args} groups={groups.slice(0, 1)} />
    </LookGrid>
  ),
}
