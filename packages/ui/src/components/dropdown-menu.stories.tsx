import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Copy, Download, Ellipsis, FolderInput, Pencil, Trash2 } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "./button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu"

const meta = {
  title: "Components/DropdownMenu",
  component: DropdownMenu,
  parameters: { docs: { story: { inline: false, height: "420px" } } },
} satisfies Meta<typeof DropdownMenu>

export default meta
type Story = StoryObj<typeof meta>

const fileItems = (
  <>
    <DropdownMenuLabel>trip-plan.txt</DropdownMenuLabel>
    <DropdownMenuItem onSelect={fn()} shortcut="⌘D">
      <Download aria-hidden />
      Download
    </DropdownMenuItem>
    <DropdownMenuItem onSelect={fn()} shortcut="F2">
      <Pencil aria-hidden />
      Rename
    </DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Copy aria-hidden />
        Copy to
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem onSelect={fn()}>Shared folder</DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>Pixel-ish 6.1″</DropdownMenuItem>
        <DropdownMenuItem disabled>Tablet 11″ (asleep)</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuItem onSelect={fn()}>
      <FolderInput aria-hidden />
      Move to…
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuCheckboxItem defaultChecked>Agents can read</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem>Pin to sidebar</DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuLabel>Sort by</DropdownMenuLabel>
    <DropdownMenuRadioGroup defaultValue="name">
      <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="modified">Modified</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem tone="danger" onSelect={fn()} shortcut="⌫">
      <Trash2 aria-hidden />
      Delete
    </DropdownMenuItem>
  </>
)

export const Default: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <IconButton label="More for trip-plan.txt" variant="secondary">
          <Ellipsis aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent>{fileItems}</DropdownMenuContent>
    </DropdownMenu>
  ),
}

export const Short: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <IconButton label="More for Daily" variant="secondary">
          <Ellipsis aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={fn()} shortcut="↵">
          Open
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>
          <Copy aria-hidden />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={fn()}>
          <Trash2 aria-hidden />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
}

export const ManyAndLong: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <IconButton label="More for trip-plan.txt" variant="secondary">
          <Ellipsis aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={fn()}>{text.long}</DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>{text.unbroken}</DropdownMenuItem>
        {many(30, (i) => (
          <DropdownMenuItem key={i} onSelect={fn()}>{`Folder ${i + 1}`}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  ),
}

export const RightToLeft: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div dir="rtl">
      <DropdownMenu {...args} dir="rtl">
        <DropdownMenuTrigger asChild>
          <IconButton label="More for trip-plan.txt" variant="secondary">
            <Ellipsis aria-hidden />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={fn()}>تنزيل</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>نسخ إلى</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onSelect={fn()}>المجلد المشترك</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem tone="danger" onSelect={fn()}>
            حذف
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
}

export const AllLooks: Story = {
  parameters: { docs: { story: { height: "640px" } } },
  render: () => (
    <LookGrid>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton label="More for trip-plan.txt" variant="secondary">
            <Ellipsis aria-hidden />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>{fileItems}</DropdownMenuContent>
      </DropdownMenu>
    </LookGrid>
  ),
}
