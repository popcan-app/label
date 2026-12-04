import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Separator } from "./separator"

const meta = {
  title: "Components/Separator",
  component: Separator,
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: (args) => (
    <Stack>
      <p className="text-sm">Device</p>
      <Separator {...args} />
      <p className="text-sm">Network</p>
    </Stack>
  ),
}

export const Vertical: Story = {
  render: (args) => (
    <div className="flex min-h-6 items-center gap-2 text-sm">
      <span>Files</span>
      <Separator {...args} orientation="vertical" />
      <span>Apps</span>
      <Separator {...args} orientation="vertical" />
      <span>Logs</span>
    </div>
  ),
}

export const Semantic: Story = {
  render: (args) => (
    <Stack>
      <p className="text-sm">Before</p>
      <Separator {...args} decorative={false} />
      <p className="text-sm">After</p>
    </Stack>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="min-w-0 truncate" title={text.unbroken}>
          {text.unbroken}
        </span>
        <Separator {...args} orientation="vertical" />
        <span className="min-w-0 truncate" title={text.long}>
          {text.long}
        </span>
      </div>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="flex min-h-6 items-center gap-2 text-sm">
      <span>الملفات</span>
      <Separator {...args} orientation="vertical" />
      <span>التطبيقات</span>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Separator {...args} />
    </LookGrid>
  ),
}
