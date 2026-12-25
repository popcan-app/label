import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, MapPin, ShieldCheck, Trash2 } from "lucide-react"
import { fn } from "storybook/test"
import { LinkRow, LinkRowList } from "./link-row"

const camera = <Camera />
const place = <MapPin />
const shield = <ShieldCheck />
const trash = <Trash2 />

const meta = {
  title: "Components/Apps/LinkRow",
  component: LinkRow,
  args: { label: "Camera", description: "Picture from a file", icon: camera, onClick: fn() },
  argTypes: {
    icon: { control: false },
    iconTone: { control: "inline-radio", options: ["neutral", "ok", "warn", "danger"] },
  },
  render: (args) => (
    <LinkRowList>
      <LinkRow {...args} />
    </LinkRowList>
  ),
} satisfies Meta<typeof LinkRow>

export default meta
type Story = StoryObj<typeof meta>

const list = (
  <LinkRowList>
    <LinkRow icon={camera} label="Camera" description="Picture from a file" onClick={fn()} />
    <LinkRow icon={place} label="Place" description="Riverton, old town" action="Change" href="#place" />
    <LinkRow icon={shield} iconTone="ok" label="Android 16" description="Up to date" action="Check" onClick={fn()} />
    <LinkRow icon={trash} iconTone="danger" label="Remove" onClick={fn()} />
  </LinkRowList>
)

export const Default: Story = {}

export const List: Story = { render: () => list }

export const OneRow: Story = {
  render: () => <LinkRow as="div" label="Version 24.13.0 is out" action="See it" className="bg-surface" href="#app" />,
}

export const Plain: Story = {
  render: () => (
    <LinkRowList variant="plain">
      <LinkRow icon={place} label="Place" value="Riverton" href="#place" />
      <LinkRow icon={shield} label="Backups" value="Today" warning="Save your backup key" href="#backups" />
      <LinkRow label={text.long} value={text.unbroken} warning={text.long} onClick={fn()} />
    </LinkRowList>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow>
      <LinkRowList>
        <LinkRow icon={camera} label={text.long} description={text.unbroken} action={text.long} onClick={fn()} />
        <LinkRow label={text.unbroken} onClick={fn()} />
      </LinkRowList>
    </Narrow>
  ),
}

export const Many: Story = {
  render: () => (
    <LinkRowList>
      {many(40, (index) => (
        <LinkRow key={index} label={`Row ${index + 1}`} onClick={fn()} />
      ))}
    </LinkRowList>
  ),
}

export const Disabled: Story = { args: { disabled: true, description: "Start the phone first" } }

export const RightToLeft: Story = { render: () => <div dir="rtl">{list}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{list}</LookGrid> }
