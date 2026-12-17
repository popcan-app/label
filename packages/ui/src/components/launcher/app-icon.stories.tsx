import { LookGrid, Narrow, Row, sampleApps, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { AppIcon } from "./app-icon"
import { appColors, appTones } from "./tint"

const meta = {
  title: "Components/Launcher/AppIcon",
  component: AppIcon,
  args: { name: "Greenleaf Market", size: "lg" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl", "2xl"] },
    color: { control: "select", options: appColors },
    tone: { control: "select", options: appTones },
  },
} satisfies Meta<typeof AppIcon>

export default meta
type Story = StoryObj<typeof meta>

const glyph =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='7'/%3E%3C/svg%3E"

const names = ["Greenleaf Market", "Parcelo", "Bankly", "Chatter", "Notes", "Keystone", "Files", "Trailmap"]

const runningBadge = <span className="block size-2.5 rounded-full bg-ok ring-2 ring-background" />

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <AppIcon {...args} size="sm" />
      <AppIcon {...args} size="md" />
      <AppIcon {...args} size="lg" />
      <AppIcon {...args} size="xl" />
      <AppIcon {...args} size="2xl" />
    </Row>
  ),
}

export const Tints: Story = {
  render: () => (
    <Row>
      {names.map((name) => (
        <AppIcon key={name} name={name} size="lg" label={name} />
      ))}
    </Row>
  ),
}

export const AllColours: Story = {
  render: () => (
    <Row>
      {appColors.map((color) => (
        <AppIcon key={color} name={color} color={color} size="lg" label={color} />
      ))}
    </Row>
  ),
}

export const AllTones: Story = {
  render: () => (
    <Row>
      {appTones.map((tone) => (
        <AppIcon key={tone} name={tone} tone={tone} size="lg" label={tone} />
      ))}
    </Row>
  ),
}

export const Image: Story = {
  args: { src: glyph, label: "Greenleaf Market" },
}

export const WithBadge: Story = {
  args: { badge: runningBadge },
}

export const HostileNames: Story = {
  render: () => (
    <Row>
      <AppIcon name="" size="lg" label="Empty name" />
      <AppIcon name={"‮​evil"} size="lg" label="Bidi controls" />
      <AppIcon name="<img src=x>" size="lg" label="Markup" />
      <AppIcon name="élan" size="lg" label="Accented" />
      <AppIcon name="😀 Smile" size="lg" label="Emoji" />
    </Row>
  ),
}

export const LongName: Story = {
  render: () => (
    <Narrow width={120}>
      <Row>
        <AppIcon name={text.long} size="lg" label={text.long} />
        <AppIcon name={text.unbroken} size="lg" label={text.unbroken} />
      </Row>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        <AppIcon name="الملاحظات" size="lg" badge={runningBadge} label="الملاحظات" />
        <AppIcon name="الخرائط" size="lg" label="الخرائط" />
      </Row>
    </div>
  ),
}

export const OwnPaint: Story = {
  render: () => (
    <Row>
      {sampleApps.map((app) => (
        <AppIcon key={app.id} name={app.name} paint={app.paint} size="2xl" label={app.name} />
      ))}
    </Row>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {names.slice(0, 5).map((name) => (
          <AppIcon key={name} name={name} size="md" label={name} />
        ))}
      </Row>
    </LookGrid>
  ),
}
