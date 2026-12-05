import { LookGrid, Narrow, Row, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Search, X } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "./button"
import { Input } from "./input"

const searchIcon = <Search aria-hidden />

const meta = {
  title: "Components/Input",
  component: Input,
  args: { placeholder: "Find in folder", "aria-label": "Find in folder", onChange: fn() },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcons: Story = {
  args: {
    start: <Search aria-hidden />,
    end: (
      <IconButton label="Clear" size="sm">
        <X aria-hidden />
      </IconButton>
    ),
    defaultValue: "statement",
  },
}

export const States: Story = {
  render: (args) => (
    <Stack>
      <Input {...args} aria-label="Empty" />
      <Input {...args} aria-label="Filled" defaultValue="lab.example.net" />
      <Input {...args} aria-label="Invalid" aria-invalid defaultValue="not a host" />
      <Input {...args} aria-label="Disabled" disabled defaultValue="Asleep" />
      <Input {...args} aria-label="Read only" readOnly defaultValue="com.example.testshop" />
    </Stack>
  ),
}

export const SearchField: Story = {
  render: (args) => (
    <Stack>
      <Input
        {...args}
        variant="search"
        start={searchIcon}
        placeholder="Search 214 contacts"
        aria-label="Search contacts"
      />
      <Input {...args} variant="search" start={searchIcon} defaultValue="greenleaf" aria-label="Filter databases" />
      <Input {...args} variant="search" start={searchIcon} disabled aria-label="Disabled search" />
    </Stack>
  ),
}

export const Mono: Story = {
  args: { className: "font-mono text-xs", defaultValue: "192.0.2.53", "aria-label": "Primary DNS server" },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <Stack>
        <Input {...args} defaultValue={text.unbroken} start={searchIcon} />
        <Input {...args} placeholder={text.long} />
      </Stack>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Input {...args} start={searchIcon} defaultValue="قائمة التسوق" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <Input {...args} start={searchIcon} />
        <Input {...args} aria-invalid defaultValue="taken" />
      </Row>
    </LookGrid>
  ),
}
