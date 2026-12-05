import { LookGrid, many, Narrow, Row, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Globe, Smartphone, Tablet } from "lucide-react"
import { fn } from "storybook/test"
import { Field } from "./field"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger } from "./select"

const meta = {
  title: "Components/Select",
  component: Select,
  args: { onValueChange: fn() },
  parameters: { docs: { story: { inline: false, height: "380px" } } },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const phoneIcon = <Smartphone aria-hidden />
const tabletIcon = <Tablet aria-hidden />
const globeIcon = <Globe aria-hidden />

const deviceItems = (
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Phones</SelectLabel>
      <SelectItem value="pixel" icon={phoneIcon} description="1080 × 2400, 420 dpi">
        Pixel-ish 6.1″
      </SelectItem>
      <SelectItem value="compact" icon={phoneIcon} description="720 × 1600, 320 dpi">
        Compact 5.4″
      </SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Tablets</SelectLabel>
      <SelectItem value="tablet" icon={tabletIcon}>
        Tablet 11″
      </SelectItem>
      <SelectItem value="fold" icon={tabletIcon} disabled description="Needs device image 16.2">
        Foldable 7.6″
      </SelectItem>
    </SelectGroup>
  </SelectContent>
)

const regionItems = (
  <SelectContent>
    <SelectItem value="auto">Automatic</SelectItem>
    <SelectItem value="eu">Europe</SelectItem>
    <SelectItem value="us">United States</SelectItem>
  </SelectContent>
)

export const Default: Story = {
  render: (args) => (
    <Select {...args}>
      <SelectTrigger aria-label="Region" placeholder="Choose a region" />
      {regionItems}
    </Select>
  ),
}

export const InField: Story = {
  render: (args) => (
    <Field label="Screen" description="The device restarts with the new screen.">
      <Select {...args} defaultValue="pixel">
        <SelectTrigger placeholder="Choose a screen" />
        {deviceItems}
      </Select>
    </Field>
  ),
}

export const Open: Story = {
  render: (args) => (
    <Field label="Screen">
      <Select {...args} defaultOpen defaultValue="pixel">
        <SelectTrigger placeholder="Choose a screen" />
        {deviceItems}
      </Select>
    </Field>
  ),
}

export const States: Story = {
  render: (args) => (
    <Stack>
      <Field label="Empty">
        <Select {...args}>
          <SelectTrigger placeholder="Choose a region" />
          {regionItems}
        </Select>
      </Field>
      <Field label="With icon">
        <Select {...args} defaultValue="eu">
          <SelectTrigger start={globeIcon} />
          {regionItems}
        </Select>
      </Field>
      <Field label="Invalid" error="Pick a region to continue.">
        <Select {...args}>
          <SelectTrigger placeholder="Choose a region" />
          {regionItems}
        </Select>
      </Field>
      <Field label="Disabled" description="The device is asleep." disabled>
        <Select {...args} defaultValue="us">
          <SelectTrigger />
          {regionItems}
        </Select>
      </Field>
    </Stack>
  ),
}

const levels = [
  ["never", "Never", "neutral"],
  ["ask", "Ask", "primary"],
  ["agent", "Agent", "agent"],
  ["warn", "Warn first", "warn"],
  ["always", "Always", "ok"],
] as const

const levelItems = (
  <SelectContent>
    {levels.map(([value, label]) => (
      <SelectItem key={value} value={value}>
        {label}
      </SelectItem>
    ))}
  </SelectContent>
)

export const Pills: Story = {
  render: (args) => (
    <Row>
      {levels.map(([value, label, tone]) => (
        <Select {...args} key={value} defaultValue={value}>
          <SelectTrigger variant="pill" tone={tone} aria-label={`Calls: ${label}`} />
          {levelItems}
        </Select>
      ))}
      <Select {...args} defaultValue="ask" disabled>
        <SelectTrigger variant="pill" tone="primary" aria-label="Messages" />
        {levelItems}
      </Select>
      <Narrow width={90}>
        <Select {...args} defaultValue="warn">
          <SelectTrigger variant="pill" tone="warn" aria-label="Location" />
          {levelItems}
        </Select>
      </Narrow>
    </Row>
  ),
}

const longItems = (
  <SelectContent>
    <SelectItem value="long" description={text.long}>
      {text.long}
    </SelectItem>
    <SelectItem value="unbroken">{text.unbroken}</SelectItem>
  </SelectContent>
)

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <Stack>
        <Field label={text.long}>
          <Select {...args} defaultValue="long">
            <SelectTrigger />
            {longItems}
          </Select>
        </Field>
        <Field label="Snapshot">
          <Select {...args} defaultValue="unbroken" defaultOpen>
            <SelectTrigger />
            {longItems}
          </Select>
        </Field>
      </Stack>
    </Narrow>
  ),
}

const manyItems = (
  <SelectContent>
    {many(40, (index) => (
      <SelectItem key={index} value={`snapshot-${index}`}>
        {`Snapshot ${index + 1}`}
      </SelectItem>
    ))}
  </SelectContent>
)

export const ManyItems: Story = {
  render: (args) => (
    <Field label="Snapshot">
      <Select {...args} defaultOpen>
        <SelectTrigger placeholder="Choose a snapshot" />
        {manyItems}
      </Select>
    </Field>
  ),
}

const noItems = <SelectContent />

export const NoItems: Story = {
  render: (args) => (
    <Field label="Snapshot" description="No snapshots yet." disabled>
      <Select {...args}>
        <SelectTrigger placeholder="Nothing to choose" />
        {noItems}
      </Select>
    </Field>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Field label="المنطقة">
        <Select {...args} dir="rtl" defaultValue="eu">
          <SelectTrigger start={globeIcon} />
          <SelectContent>
            <SelectItem value="eu">أوروبا</SelectItem>
            <SelectItem value="us">الولايات المتحدة</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <Select {...args} defaultValue="pixel">
          <SelectTrigger aria-label="Screen" className="w-48" />
          {deviceItems}
        </Select>
        <Select {...args}>
          <SelectTrigger aria-label="Region" aria-invalid placeholder="Choose a region" className="w-48" />
          {regionItems}
        </Select>
      </Row>
    </LookGrid>
  ),
}
