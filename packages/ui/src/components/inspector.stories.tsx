import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Copy } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "./button"
import { InspectorBox, InspectorGroup, KeyValueList, KeyValueRow, SegmentedRow, SwitchRow } from "./inspector"

const copyAction = (
  <IconButton label="Copy details" size="sm" onClick={fn()}>
    <Copy aria-hidden />
  </IconButton>
)

const meta = {
  title: "Components/Inspector",
  component: InspectorGroup,
  args: { title: "Details" },
  decorators: [(Story) => <div className="w-80 rounded-xl bg-background">{Story()}</div>],
} satisfies Meta<typeof InspectorGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Details: Story = {
  render: (args) => (
    <InspectorGroup {...args} action={copyAction}>
      <KeyValueList>
        <KeyValueRow label="Where" value="Shared folder/" mono />
        <KeyValueRow label="Modified" value="Today, 14:10" />
        <KeyValueRow label="Size" value="1.2 KB" />
        <KeyValueRow label="Package" value="com.example.testshop" mono />
      </KeyValueList>
    </InspectorGroup>
  ),
}

export const Settings: Story = {
  render: () => (
    <>
      <InspectorGroup title="Device">
        <InspectorBox>
          <SwitchRow
            label="Keep awake"
            description="Never sleep while a task runs."
            defaultChecked
            onCheckedChange={fn()}
          />
          <SwitchRow label="Show touches" onCheckedChange={fn()} />
          <SwitchRow label="Root access" description="Not available on this image." disabled />
        </InspectorBox>
      </InspectorGroup>
      <InspectorGroup title="Network">
        <SegmentedRow
          label="Traffic"
          defaultValue="vpn"
          onValueChange={fn()}
          options={[
            { value: "direct", label: "Direct" },
            { value: "vpn", label: "VPN" },
            { value: "off", label: "Offline" },
          ]}
        />
      </InspectorGroup>
    </>
  ),
}

export const Stacked: Story = {
  render: () => (
    <>
      <InspectorGroup title="This chat">
        <KeyValueList>
          <KeyValueRow label="Device" value="Pixel-ish 6.1″" />
          <KeyValueRow label="Agent" value="Claude via MCP" />
          <KeyValueRow label="Started" value="14:02" />
        </KeyValueList>
      </InspectorGroup>
      <InspectorGroup title="Who may use it">
        <InspectorBox>
          <SwitchRow label="Owner writes" defaultChecked onCheckedChange={fn()} />
          <SwitchRow label="Agents read" defaultChecked onCheckedChange={fn()} />
        </InspectorBox>
      </InspectorGroup>
    </>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow width={240}>
      <InspectorGroup title={text.long}>
        <KeyValueList>
          <KeyValueRow label="Automatic backups" value="Every night at 03:00 to the shared folder" />
          <KeyValueRow label={text.long} value={text.unbroken} mono />
        </KeyValueList>
        <SwitchRow label={text.unbroken} description={text.long} />
      </InspectorGroup>
    </Narrow>
  ),
}

export const Empty: Story = {
  render: (args) => (
    <InspectorGroup {...args}>
      <KeyValueList />
    </InspectorGroup>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <InspectorGroup title="التفاصيل">
        <KeyValueList>
          <KeyValueRow label="الحجم" value="١٫٢ ك.ب" />
        </KeyValueList>
        <SwitchRow label="إبقاء الجهاز مستيقظًا" defaultChecked />
      </InspectorGroup>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <InspectorGroup title="Device">
        <KeyValueList>
          <KeyValueRow label="Storage" value="18.4 of 32 GB" />
        </KeyValueList>
        <SwitchRow label="Keep awake" defaultChecked />
      </InspectorGroup>
    </LookGrid>
  ),
}
