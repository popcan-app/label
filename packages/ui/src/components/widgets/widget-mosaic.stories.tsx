import { LookGrid, sampleBars, sampleFaces, sampleWidgetNow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useCallback, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { AddWidgetTile } from "./add-widget-tile"
import { WidgetFace } from "./face/widget-face"
import type { WidgetColor } from "./flat"
import { parseWidget } from "./parse"
import { WidgetCard, WidgetPicture, WidgetStat, type WidgetSize } from "./widget-card"
import { WidgetChart } from "./widget-chart"
import { WidgetCode } from "./widget-code"
import { WidgetMosaic, WidgetMosaicItem } from "./widget-mosaic"

interface Tile {
  id: string
  title: string
  size: WidgetSize
  card: ReactNode
}

function flat(id: string, title: string, size: WidgetSize, color: WidgetColor, body: ReactNode): Tile {
  const card = (
    <WidgetCard title={title} flat={color} hideHeader>
      {body}
    </WidgetCard>
  )
  return { id, title, size, card }
}

function face(id: keyof typeof sampleFaces, title: string, size: WidgetSize): Tile {
  const parsed = parseWidget(sampleFaces[id])
  return {
    id,
    title,
    size,
    card: parsed.ok && <WidgetFace widget={parsed.value} size={size} now={sampleWidgetNow} onAction={fn()} />,
  }
}

const tiles: Tile[] = [
  flat(
    "loyalty",
    "Greenleaf card",
    "m",
    "green",
    <WidgetPicture className="mt-0 flex flex-1 bg-transparent p-1.5">
      <WidgetCode
        kind="barcode"
        bars={sampleBars(61, 11)}
        label="Greenleaf card barcode"
        caption="GL 4400 1234 5678"
        className="flex-1 rounded-3xl px-4"
      />
    </WidgetPicture>,
  ),
  face("coffee", "Coffee card", "s"),
  flat(
    "dinner",
    "Next event",
    "s",
    "violet",
    <>
      <WidgetStat value="19:00" />
      <WidgetPicture className="text-sm font-semibold">Dinner with Mira</WidgetPicture>
    </>,
  ),
  flat(
    "spend",
    "Grocery spend",
    "l",
    "indigo",
    <>
      <WidgetStat value="€87" caption="of €120 this week" />
      <WidgetPicture className="mt-3 flex flex-1">
        <WidgetChart
          kind="bar"
          values={[84, 112, 96, 140, 101, 87]}
          labels={["O26", "N2", "N9", "N16", "N23", "Now"]}
          label="Grocery spend per week"
          className="mt-0"
        />
      </WidgetPicture>
    </>,
  ),
  face("parcel", "Parcel", "m"),
  face("train", "Train ticket", "m"),
]

function Demo({ initial = tiles, arranging = false }: { initial?: readonly Tile[]; arranging?: boolean }) {
  const [list, setList] = useState(initial)
  const move = useCallback(
    (id: string, by: number) =>
      setList((old) => {
        const from = old.findIndex((tile) => tile.id === id)
        const next = old.filter((tile) => tile.id !== id)
        const tile = old[from]
        return tile ? next.toSpliced(from + by, 0, tile) : old
      }),
    [],
  )
  return (
    <WidgetMosaic arranging={arranging}>
      {list.map((tile, at) => (
        <WidgetMosaicItem
          key={tile.id}
          size={tile.size}
          title={tile.title}
          onEarlier={at > 0 ? () => move(tile.id, -1) : undefined}
          onLater={at < list.length - 1 ? () => move(tile.id, 1) : undefined}
          onRemove={() => setList((old) => old.filter((one) => one.id !== tile.id))}
        >
          {tile.card}
        </WidgetMosaicItem>
      ))}
      {arranging && (
        <WidgetMosaicItem>
          <AddWidgetTile onClick={fn()} />
        </WidgetMosaicItem>
      )}
    </WidgetMosaic>
  )
}

const meta = {
  title: "Components/Widgets/WidgetMosaic",
  component: WidgetMosaic,
  render: ({ arranging }) => <Demo arranging={arranging} />,
} satisfies Meta<typeof WidgetMosaic>

export default meta
type Story = StoryObj<typeof meta>

export const FourColumns: Story = { decorators: [(Story) => <div className="w-215 max-w-full">{Story()}</div>] }

export const TwoColumns: Story = { decorators: [(Story) => <div className="w-90 max-w-full">{Story()}</div>] }

export const OneColumn: Story = { decorators: [(Story) => <div className="w-65 max-w-full">{Story()}</div>] }

export const Arranging: Story = {
  args: { arranging: true },
  decorators: [(Story) => <div className="w-215 max-w-full">{Story()}</div>],
}

export const Empty: Story = {
  args: { arranging: true },
  render: ({ arranging }) => <Demo initial={[]} arranging={arranging} />,
}

export const LongText: Story = {
  args: { arranging: true },
  render: ({ arranging }) => (
    <div className="w-65 max-w-full">
      <Demo
        arranging={arranging}
        initial={[
          flat("a", text.long, "s", "teal", <WidgetStat value={text.unbroken} caption={text.long} />),
          flat("b", text.unbroken, "m", "red", <WidgetPicture className="text-sm">{text.long}</WidgetPicture>),
        ]}
      />
    </div>
  ),
}

export const RightToLeft: Story = {
  args: { arranging: true },
  render: ({ arranging }) => (
    <div dir="rtl" className="w-90 max-w-full">
      <Demo arranging={arranging} />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { arranging: true },
  render: ({ arranging }) => (
    <LookGrid>
      <Demo arranging={arranging} initial={tiles.slice(0, 3)} />
    </LookGrid>
  ),
}
