import { lookAttributes, defaultLook } from "@popcan/tokens/looks"
import { widgetPaletteNames } from "@popcan/tokens/widgets"
import { sampleFaces, sampleWidgetNow, type SampleFaceName } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { parseWidget } from "../parse"
import type { WidgetDefinition } from "../schema"
import { facePlatforms, type FacePlatform } from "./context"
import { WidgetFace } from "./widget-face"

function read(input: unknown): WidgetDefinition {
  const result = parseWidget(input)
  return result.ok ? result.value : { version: 1, id: "broken", title: "Unreadable widget", blocks: [] }
}

const names = Object.keys(sampleFaces) as SampleFaceName[]
const sizes = ["s", "m", "l"] as const

const meta = {
  title: "Components/Widgets/WidgetFace",
  component: WidgetFace,
  args: {
    widget: read(sampleFaces.spent),
    now: sampleWidgetNow,
    onAction: fn(),
    onReveal: fn(),
    frame: facePlatforms.web.l,
    size: "l",
  },
} satisfies Meta<typeof WidgetFace>

export default meta
type Story = StoryObj<typeof meta>
type Args = Story["args"]

function Board({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-start gap-5">{children}</div>
}

function Wall({
  args,
  platform,
  only = names,
}: {
  args: Args
  platform: FacePlatform
  only?: readonly SampleFaceName[]
}) {
  return (
    <div className="grid gap-8">
      {only.map((name) => (
        <Board key={name}>
          {sizes.map((size) => (
            <WidgetFace
              key={size}
              {...args}
              widget={read(sampleFaces[name])}
              size={size}
              platform={platform}
              frame={facePlatforms[platform][size]}
            />
          ))}
        </Board>
      ))}
    </div>
  )
}

export const Default: Story = {}

export const Web: Story = { render: (args) => <Wall args={args} platform="web" /> }

export const Iphone: Story = { render: (args) => <Wall args={args} platform="iphone" /> }

export const Android: Story = { render: (args) => <Wall args={args} platform="android" /> }

export const InteractiveBlocks: Story = {
  render: (args) => (
    <Wall
      args={args}
      platform="web"
      only={["askAgent", "shopping", "water", "question", "locker", "washer", "running", "habits", "bill", "news"]}
    />
  ),
}

export const OpenedSecret: Story = {
  args: {
    widget: read(sampleFaces.locker),
    values: { "blocks.0": { secret: { text: "4711" } } },
  },
}

export const Palettes: Story = {
  render: (args) => (
    <Board>
      {widgetPaletteNames.map((palette) => (
        <WidgetFace
          key={palette}
          {...args}
          widget={read({
            version: 1,
            id: palette,
            title: palette,
            face: {
              palette,
              label: palette,
              title: "Second line",
              picture: { kind: "figure", figure: "pills", label: "4 of 6", value: 4, max: 6 },
            },
            blocks: [],
          })}
          size="s"
          frame={facePlatforms.web.s}
        />
      ))}
    </Board>
  ),
}

export const BothThemes: Story = {
  render: (args) => (
    <div className="grid gap-4">
      {(["light", "dark"] as const).map((scheme) => (
        <div key={scheme} {...lookAttributes(defaultLook[scheme])} className="rounded-xl bg-background p-4">
          <Wall args={args} platform="web" only={["weather", "ridePhoto", "parcel", "spent"]} />
        </div>
      ))}
    </div>
  ),
}

export const LongText: Story = {
  args: {
    widget: read({
      version: 1,
      id: "long",
      title: "Long",
      face: {
        palette: "berry",
        label: "Shipment from the Amsterdam Central warehouse",
        title: "The courier could not find the entrance and will try again on Thursday afternoon",
        detail: "Left with the neighbour on the second floor, flat twenty four",
        rows: [{ title: "Everything that came with it and more", value: "Rescheduled for now", progress: 0.4 }],
        buttons: [{ label: "Remind me tomorrow morning", action: "remind" }],
      },
      blocks: [],
    }),
  },
}

export const Empty: Story = {
  args: {
    widget: read({ version: 1, id: "empty", title: "Parcels", face: { palette: "kraft", rows: [] }, blocks: [] }),
  },
}

export const FillsItsPlace: Story = {
  args: { frame: undefined, size: "m" },
  render: (args) => (
    <div className="grid w-full max-w-3xl auto-rows-42 grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3.5">
      <WidgetFace {...args} className="h-full" />
    </div>
  ),
}
