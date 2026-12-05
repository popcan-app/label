import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { SettingsGroup, SettingsRow } from "./settings-layout"
import { SettingsSelect } from "./settings-select"

const meta = {
  title: "Components/Settings/SettingsSelect",
  component: SettingsSelect,
  args: {
    label: "Stay signed in for",
    defaultValue: "30 days",
    options: ["1 day", "7 days", "30 days", "90 days"],
    onValueChange: fn(),
  },
} satisfies Meta<typeof SettingsSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InRow: Story = {
  render: (args) => (
    <div className="w-130">
      <SettingsGroup title="Sessions">
        <SettingsRow label="Stay signed in for" description="Applies to new sign-ins">
          <SettingsSelect {...args} />
        </SettingsRow>
        <SettingsRow label="Language">
          <SettingsSelect
            label="Language"
            defaultValue="en"
            options={[
              { value: "en", label: "English" },
              { value: "de", label: "Deutsch" },
              { value: "ru", label: "Русский", disabled: true },
            ]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
    </div>
  ),
}

export const Placeholder: Story = { args: { defaultValue: undefined, placeholder: "Choose a period" } }

export const Invalid: Story = { args: { invalid: true } }

export const Disabled: Story = { args: { disabled: true } }

export const ZeroOptions: Story = { args: { options: [], defaultValue: undefined, placeholder: "Nothing to choose" } }

export const ManyOptions: Story = {
  args: { options: Array.from({ length: 40 }, (_, index) => `${index + 1} days`), defaultValue: "12 days" },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={200}>
      <SettingsSelect {...args} options={[text.long, text.unbroken]} defaultValue={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SettingsSelect {...args} label="اللغة" options={["العربية", "English"]} defaultValue="العربية" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SettingsSelect {...args} />
    </LookGrid>
  ),
}
