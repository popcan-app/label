import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bell,
  Bot,
  Box,
  Eye,
  Globe,
  HardDrive,
  HardDriveDownload,
  History,
  KeyRound,
  Plug,
  Plus,
  Settings,
  Shield,
  Smartphone,
  TriangleAlert,
} from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { Input } from "../input"
import { Switch } from "../switch"
import {
  SettingsAction,
  SettingsGroup,
  SettingsIcon,
  SettingsLayout,
  SettingsNote,
  SettingsRow,
  type SettingsTone,
} from "./settings-layout"

const sections = [
  { id: "general", label: "General", icon: <Settings /> },
  { id: "security", label: "Sign-in and security", icon: <Shield />, group: "Access" },
  { id: "access", label: "API and MCP access", icon: <Plug />, group: "Access" },
  { id: "notify", label: "Notifications", icon: <Bell />, group: "Server" },
  { id: "network", label: "Network and domain", icon: <Globe />, group: "Server" },
  { id: "storage", label: "Storage and retention", icon: <Box />, group: "Server" },
  { id: "privacy", label: "Privacy and logs", icon: <Eye />, group: "Server" },
  { id: "danger", label: "Export and reset", icon: <TriangleAlert />, iconTone: "danger" as const, group: "Server" },
]

const links = [
  { id: "agent", label: "Agent and models", icon: <Bot /> },
  { id: "backups", label: "Backups", icon: <HardDriveDownload /> },
  { id: "vault", label: "Stash", icon: <KeyRound /> },
]

const tones: SettingsTone[] = ["neutral", "primary", "ok", "warn", "danger", "agent"]

const search = <Input aria-label="Find a setting" placeholder="Find a setting" />

const generalBody = (
  <>
    <SettingsGroup title="This server">
      <SettingsRow label="Name" description="Shown in the sidebar and in notifications">
        <Input aria-label="Server name" defaultValue="Home lab" className="w-48" />
      </SettingsRow>
      <SettingsRow label="Keyboard shortcuts" description="Press ? anywhere to see them">
        <Switch aria-label="Keyboard shortcuts" defaultChecked />
      </SettingsRow>
    </SettingsGroup>
    <SettingsGroup title="Danger zone" tone="danger">
      <SettingsRow label="Reset Popcan" description="Removes every device, setting and secret on all servers">
        <Button size="sm" variant="danger">
          Reset…
        </Button>
      </SettingsRow>
    </SettingsGroup>
  </>
)

const meta = {
  title: "Components/Settings/SettingsLayout",
  component: SettingsLayout,
  args: {
    sections,
    value: "general",
    onValueChange: fn(),
    search,
    links,
    onLinkClick: fn(),
    children: generalBody,
  },
  decorators: [(Story) => <div className="h-[560px] overflow-hidden rounded-xl bg-background">{Story()}</div>],
  parameters: { docs: { story: { inline: false, height: "600px" } } },
} satisfies Meta<typeof SettingsLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Switching() {
  const [value, setValue] = useState("general")
  return (
    <SettingsLayout sections={sections} value={value} onValueChange={setValue} search={search}>
      {generalBody}
    </SettingsLayout>
  )
}

export const Interactive: Story = { render: () => <Switching /> }

export const WithDescription: Story = {
  args: {
    value: "access",
    description: "Clients reach your devices only with the capabilities you grant.",
  },
}

export const ItemsAndActions: Story = {
  args: {
    value: "security",
    children: (
      <>
        <SettingsNote icon={<Shield />}>
          Popcan keeps nothing outside your servers. Logs hold ids, counts and timings.
        </SettingsNote>
        <SettingsGroup title="Connected">
          <SettingsRow icon={<HardDrive />} iconTone="primary" label="lab.example.net" description="Primary · up 21 d">
            <Button size="sm" variant="ghost">
              Manage
            </Button>
          </SettingsRow>
          <SettingsRow icon={<Smartphone />} label="Popcan on a phone" description="Last seen 2 h ago">
            <Button size="sm" variant="danger-ghost">
              Revoke
            </Button>
          </SettingsRow>
          <SettingsRow icon={<History />} iconTone="agent" label={text.long} description={text.unbroken} />
          <SettingsAction hint="Run one command on the new machine">
            <Button size="sm">
              <Plus aria-hidden />
              Pair a node
            </Button>
          </SettingsAction>
        </SettingsGroup>
      </>
    ),
  },
}

export const IconTones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3 p-4">
      {tones.map((tone) => (
        <SettingsIcon key={tone} tone={tone}>
          <Shield />
        </SettingsIcon>
      ))}
      <SettingsIcon size="sm">
        <Settings />
      </SettingsIcon>
      <SettingsIcon size="lg" tone="ok">
        <Shield />
      </SettingsIcon>
    </div>
  ),
}

const runNow = <Button variant="ghost">Run now</Button>

export const PlainGroup: Story = {
  render: () => (
    <div className="max-w-180 p-4">
      <SettingsGroup
        look="plain"
        title="Night work"
        description="The server does this while you sleep."
        action={runNow}
      >
        <SettingsRow label="Updates" description="Between 3:00 and 5:00" />
        <SettingsRow label="Backups">
          <Switch aria-label="Backups" defaultChecked />
        </SettingsRow>
      </SettingsGroup>
    </div>
  ),
}

export const NothingMatches: Story = {
  args: { sections: [], links: [], emptyNav: "No settings match", children: null },
}

export const ManySections: Story = {
  args: {
    sections: many(40, (index) => ({ id: `s${index}`, label: `Section ${index + 1}`, group: `Group ${index % 4}` })),
    value: "s3",
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={360}>
      <SettingsLayout
        {...args}
        sections={[
          { id: "a", label: text.long, description: text.unbroken },
          { id: "b", label: text.unbroken },
        ]}
        value="a"
        description={text.long}
      >
        <SettingsGroup title={text.unbroken}>
          <SettingsRow label={text.unbroken} description={text.long}>
            <Button size="sm">{text.long}</Button>
          </SettingsRow>
        </SettingsGroup>
      </SettingsLayout>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="h-full">
      <SettingsLayout
        {...args}
        sections={[
          { id: "general", label: "عام" },
          { id: "access", label: "الوصول" },
        ]}
        value="general"
      >
        <SettingsGroup title="هذا الخادم">
          <SettingsRow label="الاسم" description="يظهر في الشريط الجانبي" />
        </SettingsGroup>
      </SettingsLayout>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <SettingsGroup title="This server">
        <SettingsRow label="Name" description="Shown in the sidebar" />
        <SettingsRow label="Owner">
          <Switch aria-label="Owner" defaultChecked />
        </SettingsRow>
      </SettingsGroup>
    </LookGrid>
  ),
}
