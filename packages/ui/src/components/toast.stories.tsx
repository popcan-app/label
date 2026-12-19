import { LookGrid, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Toast, ToastProvider, ToastViewport, type ToastProps, type ToastTone } from "./toast"

const meta = {
  title: "Components/Toast",
  component: Toast,
  args: { title: "Copied to clipboard", open: true, onOpenChange: fn(), duration: Infinity },
  parameters: { docs: { story: { inline: false, height: "320px" } } },
  render: (args) => (
    <ToastProvider>
      <Toast {...args} />
      <ToastViewport />
    </ToastProvider>
  ),
} satisfies Meta<typeof Toast>

export default meta
type Story = StoryObj<typeof meta>

const undo = { label: "Undo", altText: "Undo the reset", onClick: fn() }

export const Default: Story = {}

export const WithDescription: Story = {
  args: { title: "Snapshot saved", description: "Phone 8 can return to this state from Backups." },
}

export const WithAction: Story = { args: { title: "Widget removed", action: undo } }

export const Closable: Story = { args: { title: "Snapshot saved", closable: true } }

export const Persistent: Story = { args: { title: "Snapshot saved", persistent: true } }

export const PersistentProvider: Story = {
  render: (args) => (
    <ToastProvider persistent>
      <Toast {...args} title="Stays until you close it" />
      <ToastViewport />
    </ToastProvider>
  ),
}

export const Ok: Story = { args: { tone: "ok", title: "Restored Phone 8" } }

export const Danger: Story = {
  args: { tone: "danger", title: "Upload failed", description: "The device went offline.", action: undo },
}

export const Agent: Story = { args: { tone: "agent", title: "The agent is building the widget" } }

export const LongText: Story = {
  args: { title: text.long, description: text.unbroken, action: { ...undo, label: text.long } },
}

export const RightToLeft: Story = {
  args: {
    title: "تم النسخ",
    closable: true,
    closeLabel: "إغلاق",
    action: { label: "تراجع", altText: "تراجع", onClick: fn() },
  },
  render: (args) => (
    <div dir="rtl">
      <ToastProvider dir="rtl">
        <Toast {...args} />
        <ToastViewport dir="rtl" />
      </ToastProvider>
    </div>
  ),
}

const tones: ToastTone[] = ["neutral", "ok", "danger", "agent"]

export const Stacked: Story = {
  render: (args) => (
    <ToastProvider>
      {tones.map((tone) => (
        <Toast key={tone} {...args} tone={tone} title={`Tone ${tone}`} />
      ))}
      <ToastViewport />
    </ToastProvider>
  ),
}

export const Looks: Story = {
  parameters: { docs: { story: { inline: true } } },
  render: (args) => (
    <LookGrid>
      <ToastProvider>
        <Toast {...args} tone="ok" description="Phone 8 can return to this state." action={undo} />
        <ToastViewport className="static max-w-none p-0" />
      </ToastProvider>
    </LookGrid>
  ),
}

const maxToasts = 3
const samples: Pick<ToastProps, "title" | "tone">[] = [
  { title: "Rules saved", tone: "neutral" },
  { title: "Restored Phone 8", tone: "ok" },
  { title: "Upload failed", tone: "danger" },
  { title: "The agent finished", tone: "agent" },
]

interface Item {
  id: number
  open: boolean
}

function ToastDemo() {
  const [items, setItems] = useState<Item[]>([])
  const [next, setNext] = useState(0)
  const add = () => {
    setItems((list) => [...list.filter((item) => item.open).slice(-(maxToasts - 1)), { id: next, open: true }])
    setNext(next + 1)
  }
  const close = (id: number) =>
    setItems((list) => list.map((item) => (item.id === id ? { ...item, open: false } : item)))
  return (
    <ToastProvider>
      <Button onClick={add}>Show a toast</Button>
      {items.map((item) => (
        <Toast
          key={item.id}
          tone={samples[item.id % samples.length]?.tone}
          title={samples[item.id % samples.length]?.title ?? "Done"}
          open={item.open}
          onOpenChange={(open) => {
            if (!open) close(item.id)
          }}
          action={undo}
        />
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}

export const Interactive: Story = { render: () => <ToastDemo /> }
