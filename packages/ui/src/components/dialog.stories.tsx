import { text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "./dialog"
import { Field } from "./field"
import { Input } from "./input"

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  args: { defaultOpen: true, onOpenChange: fn() },
  parameters: { docs: { story: { inline: false, height: "480px" } } },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

const footer = (
  <>
    <DialogClose asChild>
      <Button>Cancel</Button>
    </DialogClose>
    <Button variant="primary" onClick={fn()}>
      Rename
    </Button>
  </>
)

export const Default: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button>Rename</Button>
      </DialogTrigger>
      <DialogContent title="Rename trip-plan.txt" description="The file keeps its place." footer={footer}>
        <Field label="Name" hideLabel>
          <Input defaultValue="trip-plan.txt" />
        </Field>
      </DialogContent>
    </Dialog>
  ),
}

export const TitleOnly: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogContent title="Upload finished" size="sm" footer={footer} />
    </Dialog>
  ),
}

export const LongContent: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogContent title={text.long} description={text.unbroken} size="lg" footer={footer}>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} className="mb-2">
            {text.long}
          </p>
        ))}
      </DialogContent>
    </Dialog>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Dialog {...args}>
        <DialogContent dir="rtl" title="إعادة تسمية الملف" closeLabel="إغلاق" footer={footer}>
          <Input aria-label="الاسم" defaultValue="خطة الرحلة" />
        </DialogContent>
      </Dialog>
    </div>
  ),
}

export const Confirm: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogContent
        title="Delete “Daily”?"
        description="The backup from today 04:00 is removed for good."
        footer={
          <>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <Button variant="danger" onClick={fn()}>
              Delete
            </Button>
          </>
        }
      />
    </Dialog>
  ),
}

export const WithClose: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogContent title="Rename trip-plan.txt" showClose footer={footer}>
        <Field label="Name" hideLabel>
          <Input defaultValue="trip-plan.txt" />
        </Field>
      </DialogContent>
    </Dialog>
  ),
}
