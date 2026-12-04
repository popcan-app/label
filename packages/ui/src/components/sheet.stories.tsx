import { LookGrid, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Field } from "./field"
import { Input } from "./input"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "./sheet"

const meta = {
  title: "Components/Sheet",
  component: Sheet,
  args: { defaultOpen: true, onOpenChange: fn() },
  parameters: { docs: { story: { inline: false, height: "560px" } } },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

const footer = (
  <>
    <SheetClose asChild>
      <Button>Cancel</Button>
    </SheetClose>
    <Button variant="primary" onClick={fn()}>
      Save
    </Button>
  </>
)

const body = (
  <Field label="Name">
    <Input defaultValue="Pixel 8" />
  </Field>
)

export const End: Story = {
  render: (args) => (
    <Sheet {...args}>
      <SheetTrigger asChild>
        <Button>Edit device</Button>
      </SheetTrigger>
      <SheetContent title="Edit device" description="Changes apply on the next boot." footer={footer}>
        {body}
      </SheetContent>
    </Sheet>
  ),
}

export const Bottom: Story = {
  render: (args) => (
    <Sheet {...args}>
      <SheetTrigger asChild>
        <Button>Edit device</Button>
      </SheetTrigger>
      <SheetContent side="bottom" title="Edit device" description="Changes apply on the next boot." footer={footer}>
        {body}
      </SheetContent>
    </Sheet>
  ),
}

export const TitleOnly: Story = {
  render: (args) => (
    <Sheet {...args}>
      <SheetContent side="bottom" title="Upload finished" />
    </Sheet>
  ),
}

export const LongContent: Story = {
  render: (args) => (
    <Sheet {...args}>
      <SheetContent title={text.long} description={text.unbroken} footer={footer}>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} className="mb-2">
            {text.long}
          </p>
        ))}
      </SheetContent>
    </Sheet>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Sheet {...args}>
        <SheetContent dir="rtl" title="تعديل الجهاز" closeLabel="إغلاق" footer={footer}>
          <Input aria-label="الاسم" defaultValue="بكسل" />
        </SheetContent>
      </Sheet>
    </div>
  ),
}

export const Looks: Story = {
  args: { defaultOpen: false },
  parameters: { docs: { story: { inline: true } } },
  render: (args) => (
    <LookGrid>
      <Sheet {...args}>
        <SheetTrigger asChild>
          <Button>Open sheet</Button>
        </SheetTrigger>
        <SheetContent title="Edit device" footer={footer}>
          {body}
        </SheetContent>
      </Sheet>
    </LookGrid>
  ),
}
