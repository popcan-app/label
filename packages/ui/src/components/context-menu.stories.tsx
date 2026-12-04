import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Copy, Download, FolderInput, Pencil, Trash2 } from "lucide-react"
import { fn } from "storybook/test"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu"

const meta = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  parameters: { docs: { story: { inline: false, height: "420px" } } },
} satisfies Meta<typeof ContextMenu>

export default meta
type Story = StoryObj<typeof meta>

const fileItems = (
  <>
    <ContextMenuLabel>trip-plan.txt</ContextMenuLabel>
    <ContextMenuItem onSelect={fn()} shortcut="⌘D">
      <Download aria-hidden />
      Download
    </ContextMenuItem>
    <ContextMenuItem onSelect={fn()} shortcut="F2">
      <Pencil aria-hidden />
      Rename
    </ContextMenuItem>
    <ContextMenuSub>
      <ContextMenuSubTrigger>
        <Copy aria-hidden />
        Copy to
      </ContextMenuSubTrigger>
      <ContextMenuSubContent>
        <ContextMenuItem onSelect={fn()}>Shared folder</ContextMenuItem>
        <ContextMenuItem onSelect={fn()}>Pixel-ish 6.1″</ContextMenuItem>
        <ContextMenuItem disabled>Tablet 11″ (asleep)</ContextMenuItem>
      </ContextMenuSubContent>
    </ContextMenuSub>
    <ContextMenuItem onSelect={fn()}>
      <FolderInput aria-hidden />
      Move to…
    </ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuCheckboxItem defaultChecked>Agents can read</ContextMenuCheckboxItem>
    <ContextMenuCheckboxItem>Pin to sidebar</ContextMenuCheckboxItem>
    <ContextMenuSeparator />
    <ContextMenuLabel>Sort by</ContextMenuLabel>
    <ContextMenuRadioGroup defaultValue="name">
      <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
      <ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
      <ContextMenuRadioItem value="modified">Modified</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
    <ContextMenuSeparator />
    <ContextMenuItem tone="danger" onSelect={fn()} shortcut="⌫">
      <Trash2 aria-hidden />
      Delete
    </ContextMenuItem>
  </>
)

export const Default: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-32 w-64 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent>{fileItems}</ContextMenuContent>
    </ContextMenu>
  ),
}

export const ManyAndLong: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-32 w-64 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onSelect={fn()}>{text.long}</ContextMenuItem>
        <ContextMenuItem onSelect={fn()}>{text.unbroken}</ContextMenuItem>
        {many(30, (i) => (
          <ContextMenuItem key={i} onSelect={fn()}>{`Folder ${i + 1}`}</ContextMenuItem>
        ))}
      </ContextMenuContent>
    </ContextMenu>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <ContextMenu dir="rtl">
        <ContextMenuTrigger className="grid h-32 w-64 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={fn()}>تنزيل</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>نسخ إلى</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onSelect={fn()}>المجلد المشترك</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuItem tone="danger" onSelect={fn()}>
            حذف
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  ),
}

export const AllLooks: Story = {
  parameters: { docs: { story: { height: "640px" } } },
  render: () => (
    <LookGrid>
      <ContextMenu>
        <ContextMenuTrigger className="grid h-32 w-64 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent>{fileItems}</ContextMenuContent>
      </ContextMenu>
    </LookGrid>
  ),
}
