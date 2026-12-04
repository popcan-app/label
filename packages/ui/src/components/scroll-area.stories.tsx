import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ScrollArea } from "./scroll-area"

const lines = many(40, (index) => `screenshot-${String(index + 1).padStart(3, "0")}.png`)

const list = (
  <ul className="grid gap-1 p-2 text-sm">
    {lines.map((line) => (
      <li key={line} className="min-w-0 truncate" title={line}>
        {line}
      </li>
    ))}
  </ul>
)

const grid = (
  <div className="grid w-[48rem] grid-cols-6 gap-2 p-2 text-sm tabular-nums">
    {many(120, (index) => (
      <span key={index} className="rounded-sm bg-muted px-2 py-1">
        {`Cell ${index + 1}`}
      </span>
    ))}
  </div>
)

const meta = {
  title: "Components/ScrollArea",
  component: ScrollArea,
  args: { label: "Screenshots", className: "h-48 w-64 rounded-lg inset-ring inset-ring-border" },
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  render: (args) => <ScrollArea {...args}>{list}</ScrollArea>,
}

export const AlwaysVisible: Story = {
  render: (args) => (
    <ScrollArea {...args} type="always">
      {list}
    </ScrollArea>
  ),
}

export const Horizontal: Story = {
  render: (args) => (
    <ScrollArea {...args} orientation="horizontal" className="h-auto w-64 rounded-lg inset-ring inset-ring-border">
      <div className="flex w-max gap-2 p-2">
        {many(16, (index) => (
          <span key={index} className="rounded-md bg-muted px-3 py-2 text-sm">
            {`Tab ${index + 1}`}
          </span>
        ))}
      </div>
    </ScrollArea>
  ),
}

export const BothAxes: Story = {
  render: (args) => (
    <ScrollArea {...args} orientation="both" type="always">
      {grid}
    </ScrollArea>
  ),
}

export const Empty: Story = {
  render: (args) => (
    <ScrollArea {...args}>
      <p className="p-2 text-sm text-muted-foreground">No screenshots yet.</p>
    </ScrollArea>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <ScrollArea {...args} className="h-32 w-full rounded-lg inset-ring inset-ring-border">
        <p className="p-2 text-sm [overflow-wrap:anywhere]">{`${text.long} ${text.unbroken} ${text.long}`}</p>
        {list}
      </ScrollArea>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ScrollArea {...args} dir="rtl" type="always">
        {list}
      </ScrollArea>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ScrollArea {...args} type="always">
        {list}
      </ScrollArea>
    </LookGrid>
  ),
}
