import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, Box, Eye, Globe, Plug, Settings, Shield, TriangleAlert } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { Input } from "../input"
import { Switch } from "../switch"
import { SettingsGroup, SettingsLayout, SettingsRow } from "./settings-layout"

const sections = [
  { id: "general", label: "General", icon: <Settings /> },
  { id: "security", label: "Sign-in and security", icon: <Shield />, group: "Access" },
  { id: "access", label: "API and MCP access", icon: <Plug />, group: "Access" },
  { id: "notify", label: "Notifications", icon: <Bell />, group: "Server" },
  { id: "network", label: "Network and domain", icon: <Globe />, group: "Server" },
  { id: "storage", label: "Storage and retention", icon: <Box />, group: "Server" },
  { id: "privacy", label: "Privacy and logs", icon: <Eye />, group: "Server" },
  { id: "danger", label: "Export and reset", icon: <TriangleAlert />, group: "Server" },
]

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
  args: { sections, value: "general", onValueChange: fn(), search, children: generalBody },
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

export const NothingMatches: Story = {
  args: { sections: [], emptyNav: "No settings match", children: null },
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
        <SettingsGroup title={text.long}>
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
