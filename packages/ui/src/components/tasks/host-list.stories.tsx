import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { HostList } from "./host-list"

const hosts = ["example.com", "api.example.org", "cdn.example.net"]

const meta = {
  title: "Components/Tasks/HostList",
  component: HostList,
  args: { label: "Allowed hosts", hosts, onAdd: fn(), onRemove: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof HostList>

export default meta
type Story = StoryObj<typeof meta>

function HostListDemo() {
  const [list, setList] = useState<string[]>(hosts)
  return (
    <HostList
      label="Allowed hosts"
      hosts={list}
      maxHosts={6}
      onAdd={(host) => setList((current) => [...current, host])}
      onRemove={(host) => setList((current) => current.filter((item) => item !== host))}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <HostListDemo /> }

export const Empty: Story = { args: { hosts: [] } }

export const Full: Story = { args: { hosts: many(5, (i) => `host-${i + 1}.example.com`), maxHosts: 5 } }

export const ReadOnly: Story = { args: { onAdd: undefined, onRemove: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const Many: Story = { args: { hosts: many(50, (i) => `service-${i + 1}.example.test`) } }

export const LongHosts: Story = {
  render: (args) => (
    <Narrow width={240}>
      <HostList {...args} label={text.long} hosts={[`${text.unbroken}.example.com`, "example.com"]} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <HostList {...args} label="المضيفون المسموح بهم" labels={{ add: "إضافة", empty: "لا يوجد مضيفون" }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <HostList {...args} />
    </LookGrid>
  ),
}
