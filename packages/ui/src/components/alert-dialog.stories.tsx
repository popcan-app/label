import { text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "./alert-dialog"
import { Button } from "./button"

const meta = {
  title: "Components/AlertDialog",
  component: AlertDialog,
  args: { defaultOpen: true, onOpenChange: fn() },
  parameters: { docs: { story: { inline: false, height: "360px" } } },
} satisfies Meta<typeof AlertDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Danger: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogTrigger asChild>
        <Button variant="danger-ghost">Delete</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        title="Delete 3 files?"
        description="Deleted on Pixel-ish 6.1″. Android has no trash, so this can't be undone."
        confirmLabel="Delete"
        onConfirm={fn()}
      />
    </AlertDialog>
  ),
}

export const Primary: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogContent
        tone="primary"
        title="Restore this backup?"
        description="The device restarts and comes back in about two minutes."
        confirmLabel="Restore"
        onConfirm={fn()}
      />
    </AlertDialog>
  ),
}

export const Confirming: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogContent
        title="Delete 3 files?"
        description="Deleting…"
        confirmLabel="Delete"
        confirming
        onConfirm={fn()}
      />
    </AlertDialog>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogContent title={text.unbroken} description={text.long} confirmLabel={text.long} onConfirm={fn()} />
    </AlertDialog>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AlertDialog {...args}>
        <AlertDialogContent
          dir="rtl"
          title="حذف ٣ ملفات؟"
          description="لا يمكن التراجع عن هذا."
          confirmLabel="حذف"
          cancelLabel="إلغاء"
          onConfirm={fn()}
        />
      </AlertDialog>
    </div>
  ),
}
