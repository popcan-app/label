import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { Empty } from "./empty"
import { PhoneLayout, type PhoneLayoutMode } from "./phone-layout"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"

const phoneIcon = <Smartphone />

const sampleList = (
  <SourceList label="Phones" className="p-2">
    <SourceListGroup label="Phones">
      <SourceListItem icon={phoneIcon} label="Phone 6.1″" selected />
      <SourceListItem icon={phoneIcon} label="Tablet 11″" />
    </SourceListGroup>
  </SourceList>
)

const sampleDetail = (
  <div className="grid gap-2 p-4">
    <h3 className="text-base font-semibold">Phone 6.1″</h3>
    <p className="text-sm text-muted-foreground">Running a task on device.example.test</p>
  </div>
)

const samplePlaceholder = <Empty title="Pick a phone" description="Its screen and details show here." />

const meta = {
  title: "Components/PhoneLayout",
  component: PhoneLayout,
  args: {
    list: sampleList,
    detail: sampleDetail,
    placeholder: samplePlaceholder,
    view: "detail",
    onBack: fn(),
    detailTitle: "Phone 6.1″",
    listLabel: "Phones",
    detailLabel: "Phone",
  },
  decorators: [(Story) => <div className="h-96 rounded-xl border border-border bg-background">{Story()}</div>],
} satisfies Meta<typeof PhoneLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Wide: Story = { args: { mode: "wide" } }

export const WideNothingPicked: Story = { args: { mode: "wide", view: "list" } }

export const NarrowList: Story = { args: { mode: "narrow", view: "list" } }

export const NarrowDetail: Story = { args: { mode: "narrow", view: "detail" } }

const pushNames = many(30, (i) => `Phone ${i + 1}`)

function PushDemo({ mode }: { mode: PhoneLayoutMode }) {
  const [picked, setPicked] = useState<string | null>(null)
  const list = useMemo(
    () => (
      <SourceList label="Phones" className="p-2">
        <SourceListGroup label="Phones">
          {pushNames.map((name) => (
            <SourceListItem
              key={name}
              icon={phoneIcon}
              label={name}
              selected={picked === name}
              onClick={() => setPicked(name)}
            />
          ))}
        </SourceListGroup>
      </SourceList>
    ),
    [picked],
  )
  const detail = useMemo(() => <p className="p-4 text-sm">{picked}</p>, [picked])
  return (
    <PhoneLayout
      mode={mode}
      view={picked ? "detail" : "list"}
      onBack={() => setPicked(null)}
      list={list}
      detail={detail}
      placeholder={samplePlaceholder}
      detailTitle={picked}
    />
  )
}

export const AutoPush: Story = {
  render: () => <PushDemo mode="auto" />,
}

export const NarrowPush: Story = {
  render: () => <PushDemo mode="narrow" />,
}

const longDetail = <p className="p-4 text-sm [overflow-wrap:anywhere]">{text.unbroken}</p>

export const LongText: Story = {
  args: { mode: "auto", detailTitle: text.long, detail: longDetail, backLabel: text.long },
  render: (args) => (
    <Narrow width={260}>
      <div className="h-80">
        <PhoneLayout {...args} />
      </div>
    </Narrow>
  ),
}

const emptyList = <Empty title="No phones yet" description="Add one to start." />

export const ZeroItems: Story = { args: { mode: "wide", view: "list", list: emptyList } }

const rtlList = (
  <SourceList label="الهواتف" className="p-2">
    <SourceListGroup label="الهواتف">
      <SourceListItem icon={phoneIcon} label="هاتف العمل" selected />
    </SourceListGroup>
  </SourceList>
)
const rtlDetail = <p className="p-4 text-sm">هاتف العمل</p>

export const RightToLeft: Story = {
  args: { mode: "narrow", list: rtlList, detail: rtlDetail, detailTitle: "هاتف العمل", backLabel: "رجوع" },
  render: (args) => (
    <div dir="rtl" className="h-full">
      <PhoneLayout {...args} />
    </div>
  ),
}

export const OwnHeader: Story = { args: { mode: "wide", detailHeader: false, listWidth: "19.25rem" } }

export const AllLooks: Story = {
  args: { mode: "narrow" },
  render: (args) => (
    <LookGrid>
      <div className="h-48">
        <PhoneLayout {...args} />
      </div>
    </LookGrid>
  ),
  decorators: [(Story) => <div>{Story()}</div>],
}
