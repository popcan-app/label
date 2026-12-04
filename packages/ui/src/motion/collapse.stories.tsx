import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useId, useState } from "react"
import { Button } from "../components/button"
import { Collapse } from "./collapse"

const meta = {
  title: "Foundations/Motion/Collapse",
  component: Collapse,
  args: { open: true, children: "Details" },
} satisfies Meta<typeof Collapse>

export default meta
type Story = StoryObj<typeof meta>

function CollapseDemo({
  keepMounted = false,
  lines = 3,
  body,
}: {
  keepMounted?: boolean
  lines?: number
  body?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-2">
      <Button aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        {open ? "Hide details" : "Show details"}
      </Button>
      <Collapse id={id} open={open} keepMounted={keepMounted} className="w-full">
        <ul className="flex min-w-0 flex-col gap-1 rounded-lg bg-surface-2 p-3 text-sm">
          {body ? (
            <li dir="auto" className="[overflow-wrap:anywhere]">
              {body}
            </li>
          ) : (
            many(lines, (index) => (
              <li key={index} className="min-w-0 truncate">
                Snapshot {index + 1} taken on device-{index + 1}.example.test
              </li>
            ))
          )}
        </ul>
      </Collapse>
    </div>
  )
}

export const Default: Story = {
  render: (args) => (
    <Collapse {...args}>
      <p className="rounded-lg bg-surface-2 p-3 text-sm">Details</p>
    </Collapse>
  ),
}

export const Toggle: Story = { render: () => <CollapseDemo /> }

export const KeepMounted: Story = { render: () => <CollapseDemo keepMounted /> }

export const ManyItems: Story = { render: () => <CollapseDemo lines={24} /> }

export const Empty: Story = { render: () => <CollapseDemo lines={0} /> }

export const LongText: Story = {
  render: () => (
    <Narrow>
      <CollapseDemo body={`${text.long} ${text.unbroken}`} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <CollapseDemo body="تفاصيل اللقطة الأخيرة" />
    </div>
  ),
}

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <CollapseDemo />
    </LookGrid>
  ),
}
