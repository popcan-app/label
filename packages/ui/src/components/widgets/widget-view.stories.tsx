import { LookGrid, Narrow, sampleWalletPasses, sampleWidgetNow, sampleWidgets } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { parseWalletPass, parseWidget } from "./parse"
import type { WalletPass, WidgetDefinition } from "./schema"
import { WalletPassView, WidgetView } from "./widget-view"

function widget(input: unknown): WidgetDefinition {
  const result = parseWidget(input)
  return result.ok ? result.value : { version: 1, id: "broken", title: "Unreadable widget", blocks: [] }
}

function pass(input: unknown): WalletPass {
  const result = parseWalletPass(input)
  return result.ok ? result.value : { version: 1, id: "broken", name: "Unreadable pass" }
}

const formatUpdated = (at: number) => `${Math.max(0, Math.round((sampleWidgetNow - at) / 60_000))} min ago`

function Grid({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full max-w-3xl auto-rows-42 grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3.5">
      {children}
    </div>
  )
}

const meta = {
  title: "Components/Widgets/WidgetView",
  component: WidgetView,
  args: { widget: widget(sampleWidgets.points), onAction: fn(), now: sampleWidgetNow, formatUpdated },
  decorators: [(Story) => <Grid>{Story()}</Grid>],
} satisfies Meta<typeof WidgetView>

export default meta
type Story = StoryObj<typeof meta>

const homeSamples = [
  sampleWidgets.points,
  sampleWidgets.card,
  sampleWidgets.cta,
  sampleWidgets.spend,
  sampleWidgets.shortcuts,
  sampleWidgets.parcels,
  sampleWidgets.note,
  sampleWidgets.gym,
  sampleWidgets.gallery,
  sampleWidgets.steps,
  sampleWidgets.promos,
  sampleWidgets.tier,
  sampleWidgets.image,
].map(widget)

export const Default: Story = {}

export const EveryBlock: Story = {
  render: (args) => (
    <>
      {homeSamples.map((item) => (
        <WidgetView key={item.id} {...args} widget={item} />
      ))}
    </>
  ),
}

export const Actions: Story = { args: { widget: widget(sampleWidgets.tier) } }

export const Wallet: Story = { args: { widget: widget(sampleWidgets.card) } }

export const ShortText: Story = { args: { widget: widget(sampleWidgets.short) } }

export const LongText: Story = {
  args: { widget: widget(sampleWidgets.long) },
  decorators: [(Story) => <Narrow width={200}>{Story()}</Narrow>],
}

export const ManyItems: Story = { args: { widget: widget(sampleWidgets.many) } }

export const ZeroItems: Story = { args: { widget: widget(sampleWidgets.empty) } }

export const NoBlocks: Story = { args: { widget: widget(sampleWidgets.bare) } }

export const InvalidBlocksDropped: Story = { args: { widget: widget(sampleWidgets.invalid) } }

export const Loading: Story = { args: { loading: true } }

export const ErrorState: Story = { args: { error: "Couldn't refresh this widget." } }

export const RightToLeft: Story = {
  args: { widget: widget(sampleWidgets.rtl) },
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid auto-rows-42 grid-cols-2 gap-2">
        <WidgetView {...args} />
        <WidgetView {...args} widget={widget(sampleWidgets.promos)} />
        <WidgetView {...args} widget={widget(sampleWidgets.parcels)} />
      </div>
    </LookGrid>
  ),
}

export const WalletPasses: Story = {
  decorators: [(Story) => <div className="grid w-full max-w-md gap-3.5">{Story()}</div>],
  render: () => (
    <>
      {Object.values(sampleWalletPasses).map((sample) => {
        const value = pass(sample)
        return <WalletPassView key={value.id} pass={value} />
      })}
    </>
  ),
}

export const WalletPassCompact: Story = {
  render: () => <WalletPassView pass={pass(sampleWalletPasses.loyalty)} compact />,
}

export const WalletPassLongText: Story = {
  decorators: [(Story) => <Narrow width={240}>{Story()}</Narrow>],
  render: () => <WalletPassView pass={pass(sampleWalletPasses.long)} />,
}

export const WalletPassRightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  render: () => <WalletPassView pass={pass(sampleWalletPasses.rtl)} />,
}

export const WalletPassLooks: Story = {
  render: () => (
    <LookGrid>
      <WalletPassView pass={pass(sampleWalletPasses.gift)} />
    </LookGrid>
  ),
}
