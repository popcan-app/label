import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Globe, Lock, X } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { ExitTag } from "./exit-tag"
import { matchRule } from "./route-match"
import { RouteTestForm, type RouteTestResult } from "./route-test-form"
import { findExit, type RouteExit, type RoutingRule } from "./routing"

const exits: RouteExit[] = [
  { id: "direct", label: "Direct", tone: "ok", icon: <Globe /> },
  { id: "home", label: "Home router", tone: "primary", icon: <Lock /> },
  { id: "block", label: "Block", tone: "danger", icon: <X /> },
]

const rules: RoutingRule[] = [
  { id: "r1", enabled: true, conditions: [{ id: "c1", kind: "app", label: "App", value: "Bankly" }], exitId: "direct" },
  {
    id: "r2",
    enabled: true,
    conditions: [
      { id: "c1", kind: "app", label: "App", value: "Test Shop" },
      { id: "c2", kind: "domain", label: "Domain", value: "*.ads.example" },
    ],
    exitId: "block",
  },
  {
    id: "r3",
    enabled: true,
    conditions: [{ id: "c1", kind: "device", label: "Device", value: "tablet" }],
    exitId: "home",
  },
]

const devices = [
  { value: "phone", label: "Phone 6.1″" },
  { value: "tablet", label: "Tablet 11″" },
  { value: "daily", label: "Daily" },
]

const apps = [
  { value: "Test Shop", label: "Test Shop" },
  { value: "Bankly", label: "Bankly" },
  { value: "StreamBox", label: "StreamBox" },
]

const exitTag = (id: string) => {
  const exit = findExit(exits, id)
  return <ExitTag label={exit.label} tone={exit.tone} icon={exit.icon} />
}

const meta = {
  title: "Components/Network/RouteTestForm",
  component: RouteTestForm,
  args: { devices, apps, defaultAddress: "x.ads.example", onTest: fn() },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof RouteTestForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { defaultAddress: "" } }

export const MatchedRule: Story = { args: { result: { rule: 2, exit: exitTag("block") } } }

export const EverythingElse: Story = { args: { result: { rule: null, exit: exitTag("direct") } } }

export const Testing: Story = { args: { testing: true } }

export const NoDevicesOrApps: Story = { args: { devices: [], apps: [] } }

export const ManyOptions: Story = {
  args: {
    devices: many(40, (index) => ({ value: `d${index}`, label: `Phone ${index + 1}` })),
    apps: many(120, (index) => ({ value: `a${index}`, label: `App ${index + 1}` })),
  },
}

export const LongTextNarrow: Story = {
  args: {
    devices: [{ value: "long", label: text.long }],
    apps: [{ value: "unbroken", label: text.unbroken }],
    defaultAddress: `${text.unbroken}.example`,
    result: { rule: 12, exit: <ExitTag label={text.long} tone="primary" /> },
  },
  render: (args) => (
    <Narrow width={300}>
      <RouteTestForm {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    devices: [{ value: "phone", label: "الهاتف" }],
    apps: [{ value: "shop", label: "المتجر" }],
    result: { rule: 2, exit: <ExitTag label="حظر" tone="danger" /> },
    labels: {
      title: "اختبار طلب",
      device: "الجهاز",
      app: "التطبيق",
      address: "العنوان",
      test: "اختبار",
      matches: "يطابق",
      rule: (position: number) => `القاعدة ${position}`,
      fallback: "كل ما عدا ذلك",
    },
  },
  render: (args) => (
    <div dir="rtl">
      <RouteTestForm {...args} />
    </div>
  ),
}

function TestingDemo() {
  const [result, setResult] = useState<RouteTestResult | null>(null)
  return (
    <RouteTestForm
      devices={devices}
      apps={apps}
      defaultAddress="x.ads.example"
      result={result}
      onTest={(request) => {
        const index = matchRule(rules, request)
        const rule = rules[index]
        setResult({ rule: rule ? index + 1 : null, exit: exitTag(rule ? rule.exitId : "direct") })
      }}
    />
  )
}

export const Interactive: Story = { render: () => <TestingDemo /> }

export const AllLooks: Story = {
  args: { result: { rule: 2, exit: exitTag("block") } },
  render: (args) => (
    <LookGrid>
      <RouteTestForm {...args} />
    </LookGrid>
  ),
}
