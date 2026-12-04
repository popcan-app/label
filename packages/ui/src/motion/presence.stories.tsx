import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../components/button"
import { Presence } from "./presence"
import type { PresencePreset } from "./presets"

const meta = {
  title: "Foundations/Motion/Presence",
  component: Presence,
  args: { show: true, preset: "fade", children: "Saved to the shared folder" },
} satisfies Meta<typeof Presence>

export default meta
type Story = StoryObj<typeof meta>

const card = "rounded-xl bg-surface p-3 text-sm shadow-card"

function PresenceDemo({ preset, label }: { preset: PresencePreset; label: string }) {
  const [show, setShow] = useState(true)
  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <Button onClick={() => setShow((value) => !value)}>{show ? "Hide" : "Show"}</Button>
      <div className="min-h-14 w-full min-w-0">
        <Presence show={show} preset={preset} className={card}>
          <p dir="auto" className="[overflow-wrap:anywhere]">
            {label}
          </p>
        </Presence>
      </div>
    </div>
  )
}

export const Default: Story = {
  render: (args) => (
    <Presence {...args} className={card}>
      <p dir="auto">Saved to the shared folder</p>
    </Presence>
  ),
}

export const Presets: Story = {
  render: () => (
    <div className="grid min-w-0 grid-cols-3 gap-4">
      <PresenceDemo preset="fade" label="Fade" />
      <PresenceDemo preset="pop" label="Pop" />
      <PresenceDemo preset="slide" label="Slide" />
    </div>
  ),
}

export const Hidden: Story = { args: { show: false } }

export const LongText: Story = {
  render: () => (
    <Narrow>
      <PresenceDemo preset="pop" label={`${text.long} ${text.unbroken}`} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <PresenceDemo preset="slide" label="تم الحفظ في المجلد المشترك" />
    </div>
  ),
}

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <PresenceDemo preset="pop" label="Saved" />
    </LookGrid>
  ),
}
