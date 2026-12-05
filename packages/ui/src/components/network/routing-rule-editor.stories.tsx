import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AppWindow, Globe, Link, Lock, X } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import type { RouteExit, RoutingRule } from "./routing"
import { RoutingRuleEditor } from "./routing-rule-editor"

const exits: RouteExit[] = [
  { id: "direct", label: "Direct", tone: "ok", icon: <Globe /> },
  { id: "home", label: "Home router", tone: "primary", icon: <Lock /> },
  { id: "block", label: "Block", tone: "danger", icon: <X /> },
]

const appIcon = <AppWindow />
const domainIcon = <Link />

const rules: RoutingRule[] = [
  {
    id: "r1",
    enabled: true,
    conditions: [{ id: "c1", label: "App", value: "Bankly", icon: appIcon }],
    exitId: "direct",
    note: "Banks flag VPN addresses",
    hits: "212 today",
  },
  {
    id: "r2",
    enabled: true,
    conditions: [
      { id: "c1", label: "App", value: "Test Shop", icon: appIcon },
      { id: "c2", label: "Domain", value: "*.ads.example", icon: domainIcon },
    ],
    exitId: "block",
    hits: "96 today",
  },
  {
    id: "r3",
    enabled: false,
    conditions: [{ id: "c1", label: "Domain", value: "*.streambox.example", icon: domainIcon }],
    exitId: "home",
    hits: "Off",
  },
]

const meta = {
  title: "Components/Network/RoutingRuleEditor",
  component: RoutingRuleEditor,
  args: {
    rules,
    exits,
    defaultExitId: "direct",
    onRulesChange: fn(),
    onDefaultExitChange: fn(),
    onAdd: fn(),
    onEdit: fn(),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof RoutingRuleEditor>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [list, setList] = useState<RoutingRule[]>(rules)
  const [fallback, setFallback] = useState("direct")
  return (
    <RoutingRuleEditor
      rules={list}
      exits={exits}
      defaultExitId={fallback}
      onRulesChange={setList}
      onDefaultExitChange={setFallback}
      onAdd={fn()}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Empty: Story = { args: { rules: [] } }

export const Disabled: Story = { args: { disabled: true } }

export const Invalid: Story = {
  args: {
    errors: { r3: "Home router was removed. Pick another exit." },
    error: "One rule points to an exit that no longer exists",
  },
}

export const Full: Story = { args: { limit: 3 } }

export const ManyItems: Story = {
  args: {
    rules: many(40, (index) => ({
      id: `r${index}`,
      enabled: index % 4 !== 0,
      conditions: [{ id: "c", label: "Domain", value: `host-${index}.example`, icon: domainIcon }],
      exitId: index % 2 ? "home" : "direct",
      hits: `${index * 7} today`,
    })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={300}>
      <RoutingRuleEditor
        {...args}
        rules={[
          {
            id: "long",
            enabled: true,
            conditions: [{ id: "c", label: "Domain", value: `${text.unbroken}.example`, icon: domainIcon }],
            exitId: "home",
            note: text.long,
          },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RoutingRuleEditor
        {...args}
        labels={{ title: "القواعد", hint: "أول قاعدة مطابقة تقرر", everythingElse: "كل شيء آخر", add: "إضافة" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RoutingRuleEditor {...args} rules={rules.slice(0, 1)} />
    </LookGrid>
  ),
}
