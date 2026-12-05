import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import { MapPin } from "lucide-react"
import { useState, type ComponentProps } from "react"
import { Tag } from "./tag"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Field } from "./field"
import { RadioGroup, RadioGroupItem } from "./radio-group"

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  args: { "aria-label": "Agent access", defaultValue: "skills", onValueChange: fn() },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

const items = (
  <>
    <RadioGroupItem value="all" label="Read and write" description="Agents can change files here." />
    <RadioGroupItem value="skills" label="Through skills only" />
    <RadioGroupItem value="ask" label="Ask me first" description="Each request waits for your approval." />
    <RadioGroupItem value="never" label="Never" disabled description="Required while a backup runs." />
  </>
)

export const Default: Story = { render: (args) => <RadioGroup {...args}>{items}</RadioGroup> }

export const InField: Story = {
  render: ({ "aria-label": _label, ...args }) => (
    <Field label="Agent access" description="Applies to the shared folder." error="Pick an option to continue.">
      <RadioGroup {...args} defaultValue={undefined}>
        {items}
      </RadioGroup>
    </Field>
  ),
}

export const Empty: Story = { render: (args) => <RadioGroup {...args} /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <RadioGroup {...args} defaultValue="a">
        <RadioGroupItem value="a" label={text.long} description={text.unbroken} />
        <RadioGroupItem value="b" label={text.unbroken} />
      </RadioGroup>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RadioGroup {...args} defaultValue="a">
        <RadioGroupItem value="a" label="القراءة والكتابة" description="يمكن للوكلاء تغيير الملفات." />
        <RadioGroupItem value="b" label="اسألني أولاً" />
      </RadioGroup>
    </div>
  ),
}

const pin = <MapPin aria-hidden />

export const Rows: Story = {
  args: { "aria-label": "Preferred pickup point", defaultValue: "north" },
  render: (args) => (
    <div className="w-80 overflow-hidden rounded-xl bg-surface">
      <RadioGroup {...args} variant="row">
        <RadioGroupItem value="north" icon={pin} label="North Station locker" description="0.4 km, open 24 hours" />
        <RadioGroupItem value="mall" icon={pin} label="Riverside Mall" description="1.2 km, closes at 22:00" />
        <RadioGroupItem value="post" icon={pin} label="Post office" description="Closed for repairs" disabled />
        <RadioGroupItem value="long" label={text.long} description={text.unbroken} />
      </RadioGroup>
    </div>
  ),
}

const longBadge = <Tag size="sm">{text.long}</Tag>
const preferredBadge = (
  <Tag tone="primary" size="sm">
    Preferred
  </Tag>
)

function PreferredRows(props: ComponentProps<typeof RadioGroup>) {
  const [value, setValue] = useState("north")
  const end = (id: string) => (value === id ? preferredBadge : undefined)
  return (
    <div className="w-80 overflow-hidden rounded-xl bg-surface">
      <RadioGroup {...props} value={value} onValueChange={setValue} variant="row">
        <RadioGroupItem value="north" icon={pin} label="North Station locker" description="0.4 km" end={end("north")} />
        <RadioGroupItem value="mall" icon={pin} label="Riverside Mall" description="1.2 km" end={end("mall")} />
        <RadioGroupItem value="long" label={text.long} description={text.unbroken} end={end("long")} />
      </RadioGroup>
    </div>
  )
}

export const RowsWithEnd: Story = {
  args: { "aria-label": "Preferred pickup point" },
  render: ({ defaultValue: _defaultValue, ...args }) => <PreferredRows {...args} />,
}

export const CardsWithEnd: Story = {
  args: { "aria-label": "DNS resolver", defaultValue: "filter" },
  render: (args) => (
    <RadioGroup {...args} variant="card">
      <RadioGroupItem value="system" label="System" description="dns.example.net" />
      <RadioGroupItem value="filter" label="Filtered" description="filter.example.org" end={preferredBadge} />
      <RadioGroupItem value="long" label={text.long} description={text.unbroken} end={longBadge} />
    </RadioGroup>
  ),
}

export const Cards: Story = {
  args: { "aria-label": "DNS resolver", defaultValue: "filter" },
  render: (args) => (
    <RadioGroup {...args} variant="card">
      <RadioGroupItem value="system" label="System" description="dns.example.net" meta="No filtering" />
      <RadioGroupItem
        value="filter"
        label="Filtered"
        description="filter.example.org"
        meta={
          <>
            <Tag tone="ok">Ads</Tag>
            <Tag tone="warn">Trackers</Tag>
          </>
        }
      />
      <RadioGroupItem value="off" label="Custom" description="Set an address first" disabled />
      <RadioGroupItem value="long" label={text.long} description={text.unbroken} meta={text.long} />
    </RadioGroup>
  ),
}

export const EmptyRows: Story = {
  render: (args) => <RadioGroup {...args} variant="row" />,
}

export const RowsRightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="w-80 overflow-hidden rounded-xl bg-surface">
      <RadioGroup {...args} variant="row" defaultValue="a">
        <RadioGroupItem value="a" icon={pin} label="المحطة الشمالية" description="٠٫٤ كم" />
        <RadioGroupItem value="b" icon={pin} label="المركز التجاري" description="١٫٢ كم" />
      </RadioGroup>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RadioGroup {...args}>{items}</RadioGroup>
      <RadioGroup aria-label="DNS resolver" variant="card" defaultValue="a">
        <RadioGroupItem value="a" label="System" description="dns.example.net" />
        <RadioGroupItem value="b" label="Filtered" description="filter.example.org" />
      </RadioGroup>
    </LookGrid>
  ),
}
