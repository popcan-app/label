import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Search } from "lucide-react"
import { Checkbox } from "./checkbox"
import { Field } from "./field"
import { Input } from "./input"
import { Switch } from "./switch"
import { Textarea } from "./textarea"

const searchIcon = <Search aria-hidden />

const meta = {
  title: "Components/Field",
  component: Field,
  args: { label: "Device name", children: <Input placeholder="Pixel-ish 6.1″" /> },
  argTypes: { layout: { control: "inline-radio", options: ["stack", "row", "choice"] } },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithDescription: Story = {
  args: { description: "Shown in the sidebar and in notifications.", required: true },
}

export const Invalid: Story = {
  args: {
    description: "Letters, digits and dashes.",
    error: "A device with this name already exists.",
    children: <Input defaultValue="daily" />,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    description: "The device is asleep. Wake it to rename it.",
    children: <Input defaultValue="Tablet 11″" />,
  },
}

export const Layouts: Story = {
  render: () => (
    <Stack>
      <Field label="Notes">
        <Textarea placeholder="What this device is for" />
      </Field>
      <Field layout="row" label="Keep awake" description="Never sleep while a task runs.">
        <Switch defaultChecked />
      </Field>
      <Field layout="choice" label="Let agents read this device" description="Through skills only.">
        <Checkbox />
      </Field>
      <Field label="Search" hideLabel>
        <Input start={searchIcon} placeholder="Find in folder" type="search" />
      </Field>
    </Stack>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow width={220}>
      <Stack>
        <Field label={text.long} description={text.long} error={text.unbroken}>
          <Input defaultValue={text.unbroken} />
        </Field>
        <Field layout="row" label={text.unbroken} description={text.long}>
          <Switch />
        </Field>
      </Stack>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Stack>
        <Field label="اسم الجهاز" description="يظهر في الشريط الجانبي." error="الاسم مستخدم بالفعل.">
          <Input start={searchIcon} defaultValue="هاتف العمل" />
        </Field>
        <Field layout="row" label="إبقاء الجهاز مستيقظًا">
          <Switch defaultChecked />
        </Field>
      </Stack>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Stack>
        <Field label="Device name" error="Already taken.">
          <Input defaultValue="daily" />
        </Field>
        <Field layout="row" label="Keep awake">
          <Switch defaultChecked />
        </Field>
      </Stack>
    </LookGrid>
  ),
}
