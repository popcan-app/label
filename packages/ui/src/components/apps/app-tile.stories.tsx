import { LookGrid, many, Narrow, sampleApps, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { AddAppTile, AppTile, AppTileGrid, AppTileSkeleton } from "./app-tile"
import { appStates } from "./app-state"

const meta = {
  title: "Components/Apps/AppTile",
  component: AppTile,
  args: { name: "Chatter", state: "ready", line: "2 new messages", unread: 2, update: true, onClick: fn() },
  argTypes: { state: { control: "select", options: appStates } },
  render: (args) => (
    <AppTileGrid>
      <AppTile {...args} />
    </AppTileGrid>
  ),
} satisfies Meta<typeof AppTile>

export default meta
type Story = StoryObj<typeof meta>

const grid = (
  <AppTileGrid>
    {sampleApps.slice(4).map((app) => (
      <AppTile
        key={app.id}
        name={app.name}
        paint={app.paint}
        state={app.state}
        line={app.line}
        unread={app.unread}
        update={app.update !== undefined}
        href={`#${app.id}`}
      />
    ))}
    <AddAppTile href="#install" />
  </AppTileGrid>
)

export const Default: Story = {}

export const Grid: Story = { render: () => grid }

export const AllStates: Story = {
  render: () => (
    <AppTileGrid>
      {appStates.map((state) => (
        <AppTile key={state} name="Chatter" state={state} progress={state === "installing" ? 0.3 : undefined} />
      ))}
    </AppTileGrid>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <AppTileGrid>
        <AppTile {...args} name={text.long} line={text.long} unread={5000} />
        <AppTile {...args} name={text.unbroken} line={text.unbroken} />
      </AppTileGrid>
    </Narrow>
  ),
}

export const Many: Story = {
  render: () => (
    <AppTileGrid>
      {many(80, (index) => (
        <AppTile key={index} name={`App ${index + 1}`} state="ready" />
      ))}
    </AppTileGrid>
  ),
}

export const NoApps: Story = {
  render: () => (
    <AppTileGrid>
      <AddAppTile onClick={fn()} />
    </AppTileGrid>
  ),
}

export const Loading: Story = {
  render: () => (
    <AppTileGrid aria-busy>
      {many(6, (index) => (
        <AppTileSkeleton key={index} />
      ))}
    </AppTileGrid>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const RightToLeft: Story = { render: () => <div dir="rtl">{grid}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{grid}</LookGrid> }
