import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AppWindow, Globe, Smartphone } from "lucide-react"
import { RuleChip } from "./rule-chip"

const appIcon = <AppWindow />
const phoneIcon = <Smartphone />
const globeIcon = <Globe />

const meta = {
  title: "Components/Network/RuleChip",
  component: RuleChip,
  args: { label: "App", value: "StreamBox", icon: appIcon },
} satisfies Meta<typeof RuleChip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Conditions: Story = {
  render: () => (
    <Row>
      <RuleChip label="Device" value="Phone 6.1″" icon={phoneIcon} />
      <span className="text-2xs text-muted-foreground">and</span>
      <RuleChip label="App" value="Bankly" icon={appIcon} />
      <span className="text-2xs text-muted-foreground">and</span>
      <RuleChip label="Address" value="*.example.com" icon={globeIcon} />
    </Row>
  ),
}

export const NoIcon: Story = { args: { icon: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <RuleChip {...args} value={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RuleChip {...args} label="تطبيق" value="المتجر" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RuleChip {...args} />
    </LookGrid>
  ),
}
