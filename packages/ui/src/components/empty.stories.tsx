import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Folder, Upload } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Empty } from "./empty"

const folderIcon = <Folder />

const meta = {
  title: "Components/Empty",
  component: Empty,
  args: {
    icon: folderIcon,
    title: "This folder is empty",
    description: "Drop files here to upload them.",
  },
} satisfies Meta<typeof Empty>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = {
  args: {
    action: (
      <Button variant="primary" onClick={fn()}>
        <Upload aria-hidden />
        Upload
      </Button>
    ),
  },
}

export const TitleOnly: Story = { args: { icon: undefined, description: undefined, title: "No files match" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <Empty {...args} title={text.unbroken} description={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Empty {...args} title="هذا المجلد فارغ" description="اسحب الملفات هنا لرفعها." />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Empty {...args} />
    </LookGrid>
  ),
}
