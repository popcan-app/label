import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone, Tablet } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { Tag } from "../tag"
import { AppList, AppListGroup, AppListItem } from "./app-list"
import { appColors, type AppColor } from "./tint"

interface Sample {
  id: string
  name: string
  pkg: string
  color: AppColor
  size: string
  running?: boolean
  update?: boolean
}

const phoneApps: readonly Sample[] = [
  { id: "g", name: "Greenleaf Market", pkg: "com.example.greenleaf", color: "green", size: "712 MB", update: true },
  { id: "p", name: "Parcelo", pkg: "net.example.parcelo", color: "amber", size: "788 MB", running: true },
  { id: "c", name: "Chatterly", pkg: "com.example.chatterly", color: "blue", size: "904 MB" },
  { id: "n", name: "Notewise", pkg: "org.example.notewise", color: "yellow", size: "528 MB", running: true },
]

const tablet: readonly Sample[] = [
  { id: "x", name: "StreamBox", pkg: "com.example.streambox", color: "red", size: "815 MB", running: true },
  { id: "m", name: "CineMax", pkg: "com.example.cinemax", color: "purple", size: "786 MB" },
]

const phoneIcon = <Smartphone />
const tabletIcon = <Tablet />
const update = (
  <Tag tone="primary" size="sm">
    Update
  </Tag>
)

function Row({ app, selected, onSelect }: { app: Sample; selected: boolean; onSelect: (id: string) => void }) {
  return (
    <AppListItem
      name={app.name}
      packageName={app.pkg}
      color={app.color}
      size={app.size}
      running={app.running}
      badges={app.update ? update : undefined}
      selected={selected}
      onClick={() => onSelect(app.id)}
    />
  )
}

function Sampler({ onSelect }: { onSelect: (id: string) => void }) {
  const [selected, setSelected] = useState("p")
  const pick = (id: string) => {
    setSelected(id)
    onSelect(id)
  }
  return (
    <div className="w-82 bg-sidebar">
      <AppList label="Apps">
        <AppListGroup label="Phone 6.1″" icon={phoneIcon} count={phoneApps.length}>
          {phoneApps.map((app) => (
            <Row key={app.id} app={app} selected={app.id === selected} onSelect={pick} />
          ))}
        </AppListGroup>
        <AppListGroup label="Tablet 11″" icon={tabletIcon} count={tablet.length}>
          {tablet.map((app) => (
            <Row key={app.id} app={app} selected={app.id === selected} onSelect={pick} />
          ))}
        </AppListGroup>
      </AppList>
    </div>
  )
}

const meta = {
  title: "Components/Launcher/AppList",
  component: Sampler,
  args: { onSelect: fn() },
} satisfies Meta<typeof Sampler>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongText: Story = {
  render: () => (
    <Narrow width={260}>
      <AppList label="Apps">
        <AppListGroup label={text.long} icon={phoneIcon} count={2}>
          <AppListItem name={text.long} packageName={text.unbroken} size="1.0 GB" running badges={update} />
          <AppListItem name={text.unbroken} packageName={text.unbroken} size="12 MB" />
        </AppListGroup>
      </AppList>
    </Narrow>
  ),
}

export const ManyItems: Story = {
  render: () => (
    <div className="h-96 w-82 overflow-y-auto bg-sidebar">
      <AppList label="Apps">
        <AppListGroup label="Daily" icon={phoneIcon} count={40}>
          {many(40, (i) => (
            <AppListItem
              key={i}
              name={`App ${i + 1}`}
              packageName={`com.example.app${i + 1}`}
              color={appColors[i % appColors.length]}
              size={`${(i * 37) % 900} MB`}
              running={i % 3 === 0}
            />
          ))}
        </AppListGroup>
      </AppList>
    </div>
  ),
}

export const NoItems: Story = {
  render: () => (
    <div className="w-82 bg-sidebar">
      <Empty title="No apps match" description="Try another name or filter." />
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="w-82 bg-sidebar">
      <AppList label="Apps">
        <AppListItem name="Calendar" packageName="android.calendar" color="orange" size="64 MB" disabled />
      </AppList>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="w-82 bg-sidebar">
      <AppList label="التطبيقات">
        <AppListGroup label="الهاتف" icon={phoneIcon} count={2}>
          <AppListItem name="الملاحظات" packageName="org.example.notes" color="yellow" size="528 MB" running />
          <AppListItem name="الخرائط" packageName="com.example.maps" color="teal" size="1.0 GB" badges={update} />
        </AppListGroup>
      </AppList>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <AppList label="Apps">
        {phoneApps.slice(0, 3).map((app) => (
          <AppListItem
            key={app.id}
            name={app.name}
            packageName={app.pkg}
            color={app.color}
            size={app.size}
            running={app.running}
            selected={app.id === "g"}
          />
        ))}
      </AppList>
    </LookGrid>
  ),
}
