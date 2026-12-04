import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Field } from "./field"
import { RadioGroup, RadioGroupItem } from "./radio-group"

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  args: { "aria-label": "Agent access", defaultValue: "skills", onValueChange: fn() },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

const items = (
  <>
    <RadioGroupItem value="all" label="Read and write" description="Agents can change files here." />
    <RadioGroupItem value="skills" label="Through skills only" />
    <RadioGroupItem value="ask" label="Ask me first" description="Each request waits for your approval." />
    <RadioGroupItem value="never" label="Never" disabled description="Required while a backup runs." />
  </>
)

export const Default: Story = { render: (args) => <RadioGroup {...args}>{items}</RadioGroup> }

export const InField: Story = {
  render: ({ "aria-label": _label, ...args }) => (
    <Field label="Agent access" description="Applies to the shared folder." error="Pick an option to continue.">
      <RadioGroup {...args} defaultValue={undefined}>
        {items}
      </RadioGroup>
    </Field>
  ),
}

export const Empty: Story = { render: (args) => <RadioGroup {...args} /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <RadioGroup {...args} defaultValue="a">
        <RadioGroupItem value="a" label={text.long} description={text.unbroken} />
        <RadioGroupItem value="b" label={text.unbroken} />
      </RadioGroup>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RadioGroup {...args} defaultValue="a">
        <RadioGroupItem value="a" label="القراءة والكتابة" description="يمكن للوكلاء تغيير الملفات." />
        <RadioGroupItem value="b" label="اسألني أولاً" />
      </RadioGroup>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RadioGroup {...args}>{items}</RadioGroup>
    </LookGrid>
  ),
}
