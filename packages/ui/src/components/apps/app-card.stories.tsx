import { LookGrid, many, Narrow, sampleApps, SampleScreen, text, type SampleApp } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { appColors } from "../launcher/tint"
import { AppBoard, AppCard, AppCardSkeleton } from "./app-card"
import { appStates } from "./app-state"

const first = sampleApps[0]!

const meta = {
  title: "Components/Apps/AppCard",
  component: AppCard,
  args: {
    name: first.name,
    paint: first.paint,
    state: "needs-you",
    line: first.line,
    screen: <SampleScreen paint={first.paint} title={first.name} />,
    onClick: fn(),
  },
  argTypes: { state: { control: "select", options: appStates }, color: { control: "select", options: appColors } },
  render: (args) => (
    <AppBoard>
      <AppCard {...args} />
    </AppBoard>
  ),
} satisfies Meta<typeof AppCard>

export default meta
type Story = StoryObj<typeof meta>

const screens = new Map(
  sampleApps.map((app) => [app.paint, <SampleScreen key={app.id} paint={app.paint} title={app.name} />]),
)

const card = (app: SampleApp) => (
  <AppCard
    key={app.id}
    name={app.name}
    paint={app.paint}
    state={app.state}
    line={app.line}
    screen={screens.get(app.paint)}
    href={`#${app.id}`}
  />
)

export const Default: Story = {}

export const Board: Story = { render: () => <AppBoard>{sampleApps.slice(0, 4).map(card)}</AppBoard> }

export const AllStates: Story = {
  render: (args) => (
    <AppBoard>
      {appStates.map((state) => (
        <AppCard key={state} {...args} state={state} line={undefined} />
      ))}
    </AppBoard>
  ),
}

export const AllColours: Story = {
  render: () => (
    <AppBoard>
      {appColors.map((color) => (
        <AppCard
          key={color}
          name={color}
          color={color}
          state="agent"
          line="One colour, its ink follows"
          href="#color"
        />
      ))}
    </AppBoard>
  ),
}

export const NoScreen: Story = { args: { screen: undefined, paint: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <AppBoard>
        <AppCard {...args} name={text.long} line={text.long} action={text.long} />
        <AppCard {...args} name={text.unbroken} line={text.unbroken} />
      </AppBoard>
    </Narrow>
  ),
}

export const Many: Story = {
  render: () => (
    <AppBoard>
      {many(3, () => sampleApps).flatMap((apps, round) =>
        apps.map((app) => card({ ...app, name: `${app.name} ${round + 1}` })),
      )}
    </AppBoard>
  ),
}

export const Loading: Story = {
  render: () => (
    <AppBoard aria-busy>
      <AppCardSkeleton />
      <AppCardSkeleton />
      <AppCardSkeleton />
    </AppBoard>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <AppBoard>{sampleApps.slice(0, 3).map(card)}</AppBoard>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AppBoard>
        <AppCard {...args} />
      </AppBoard>
    </LookGrid>
  ),
}
