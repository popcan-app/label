import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { LinkRow } from "../apps/link-row"
import { Switch } from "../switch"
import { SettingsGroup, SettingsRow } from "./settings-layout"
import { SettingsMap, type SettingsMapGroup } from "./settings-map"

const groups: SettingsMapGroup[] = [
  {
    id: "panel",
    label: "Panel",
    items: [
      { id: "general", label: "General", description: "Names, language, time, weather", value: "English" },
      { id: "appearance", label: "Appearance", description: "Look, glass, sidebar", value: "Like the system" },
    ],
  },
  {
    id: "access",
    label: "Access",
    items: [
      { id: "account", label: "Account and sign-in", description: "Password, passkeys", value: "2 passkeys" },
      {
        id: "address",
        label: "Address",
        description: "Open Popcan from anywhere",
        mark: { status: "warn", label: "Needs you" },
      },
    ],
  },
]

const body = (
  <>
    <SettingsGroup look="plain" title="This server" description="What others see of it.">
      <SettingsRow label="Name" description="In the sidebar and in notifications">
        <span className="text-sm text-muted-foreground">Home lab</span>
      </SettingsRow>
      <SettingsRow label="Keyboard shortcuts">
        <Switch aria-label="Keyboard shortcuts" defaultChecked />
      </SettingsRow>
      <LinkRow as="div" label="Language and time" value="English" onClick={fn()} />
    </SettingsGroup>
    <SettingsGroup look="plain" title="Night work">
      <SettingsRow label="Updates" description="Between 3:00 and 5:00" />
    </SettingsGroup>
  </>
)

const meta = {
  title: "Components/Settings/SettingsMap",
  component: SettingsMap,
  args: {
    groups,
    value: "general",
    onValueChange: fn(),
    onQueryChange: fn(),
    onResult: fn(),
    title: "General",
    description: "Names, language and time.",
    children: body,
  },
  decorators: [(Story) => <div className="h-150 overflow-hidden bg-background">{Story()}</div>],
} satisfies Meta<typeof SettingsMap>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const found = many(12, (index) => ({ id: `r${index}`, label: `Night setting ${index + 1}`, description: "System" }))

function Demo() {
  const [value, setValue] = useState("general")
  const [query, setQuery] = useState("")
  const item = groups.flatMap((group) => group.items).find(({ id }) => id === value)
  const results = found.filter(({ label }) => label.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <SettingsMap
      groups={groups}
      value={value}
      onValueChange={setValue}
      query={query}
      onQueryChange={setQuery}
      results={results}
      title={item?.label}
      description={item?.description}
    >
      {body}
    </SettingsMap>
  )
}

export const Interactive: Story = { render: () => <Demo /> }

export const Search: Story = { args: { query: "night", results: found } }

export const NothingFound: Story = { args: { query: text.unbroken } }

export const PageInsideAPage: Story = {
  args: { value: "address", title: "Own domain", parent: { label: "Address", onBack: fn() } },
}

export const NarrowList: Story = { args: { list: true }, globals: { viewport: { value: "mobile1" } } }

export const NarrowPage: Story = { globals: { viewport: { value: "mobile1" } } }

export const LongText: Story = {
  args: {
    title: text.unbroken,
    description: text.long,
    groups: [{ id: "a", label: text.long, items: [{ id: "general", label: text.unbroken, value: text.long }] }],
  },
}

export const RightToLeft: Story = {
  args: { dir: "rtl", title: "عام", parent: { label: "الإعدادات", onBack: fn() } },
}

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <SettingsMap {...args} className="h-100" />
    </LookGrid>
  ),
}
