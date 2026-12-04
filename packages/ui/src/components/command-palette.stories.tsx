import { many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, FolderPlus, Moon, Smartphone, Upload } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { CommandPalette, type PaletteCommand } from "./command-palette"

const groups = [
  {
    id: "go",
    label: "Go to",
    items: [
      { id: "shared", label: "Shared folder", icon: <Cloud aria-hidden />, keywords: ["files", "storage"] },
      { id: "pixel", label: "Pixel-ish 6.1″", description: "Running a task", icon: <Smartphone aria-hidden /> },
      { id: "tablet", label: "Tablet 11″", description: "Asleep", icon: <Smartphone aria-hidden />, disabled: true },
    ],
  },
  {
    id: "actions",
    label: "Actions",
    items: [
      { id: "upload", label: "Upload files", icon: <Upload aria-hidden />, shortcut: "⌘U" },
      { id: "mkdir", label: "New folder", icon: <FolderPlus aria-hidden />, shortcut: "⇧⌘N" },
      { id: "theme", label: "Switch to a dark look", icon: <Moon aria-hidden />, keywords: ["theme", "ink"] },
    ],
  },
] satisfies { id: string; label: string; items: PaletteCommand[] }[]

const meta = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  args: { open: true, onOpenChange: fn(), onSelect: fn(), groups },
  parameters: { docs: { story: { inline: false, height: "520px" } } },
} satisfies Meta<typeof CommandPalette>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function ToggleDemo(args: Story["args"]) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open palette</Button>
      <CommandPalette groups={groups} onSelect={fn()} {...args} open={open} onOpenChange={setOpen} />
    </>
  )
}

export const Toggle: Story = { render: (args) => <ToggleDemo {...args} /> }

export const NoCommands: Story = { args: { groups: [] } }

export const ManyAndLong: Story = {
  args: {
    groups: [
      {
        id: "many",
        label: text.long,
        items: [
          { id: "long", label: text.long, description: text.unbroken },
          ...many(200, (i) => ({ id: `c${i}`, label: `Command ${i + 1}` })),
        ],
      },
    ],
  },
}
