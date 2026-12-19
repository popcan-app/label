import { Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "./button"
import { Field } from "./field"
import { Input } from "./input"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover"

const meta = {
  title: "Components/Popover",
  component: Popover,
  parameters: { docs: { story: { inline: false, height: "300px" } } },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button>Rename</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Rename device">
        <Stack>
          <Field label="Device name">
            <Input defaultValue="Phone 6.1″" />
          </Field>
          <div className="flex justify-end gap-2">
            <PopoverClose asChild>
              <Button size="sm">Cancel</Button>
            </PopoverClose>
            <PopoverClose asChild>
              <Button size="sm" variant="primary" onClick={fn()}>
                Save
              </Button>
            </PopoverClose>
          </div>
        </Stack>
      </PopoverContent>
    </Popover>
  ),
}

export const LongText: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button>Details</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Details" className="[overflow-wrap:anywhere]">
        {text.long} {text.unbroken}
      </PopoverContent>
    </Popover>
  ),
}

export const Closed: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Open popover</Button>
      </PopoverTrigger>
      <PopoverContent>Content</PopoverContent>
    </Popover>
  ),
}
