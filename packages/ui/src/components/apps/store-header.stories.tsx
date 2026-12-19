import { LookGrid, Narrow, repeatedLandmarks, sampleApp, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { StoreHeader, StoreHeaderSkeleton, type StoreInstallState } from "./store-header"

const weather = { name: "Weatherly", paint: sampleApp("fjord").paint }

const meta = {
  title: "Components/Apps/StoreHeader",
  component: StoreHeader,
  args: {
    ...weather,
    maker: "Example Skies",
    summary: "Rain by the minute, and a calm week view",
    meta: <Tag shape="pill">Weather</Tag>,
    install: { kind: "not-installed" },
    onInstall: fn(),
    onUpdate: fn(),
    onCancel: fn(),
    onOpen: fn(),
  },
} satisfies Meta<typeof StoreHeader>

export default meta
type Story = StoryObj<typeof meta>

const states: StoreInstallState[] = [
  { kind: "not-installed" },
  { kind: "installed" },
  { kind: "update", version: "18.4" },
  { kind: "waiting" },
  { kind: "installing", progress: 0.34 },
  { kind: "installing", progress: null },
  { kind: "updating", progress: 0.8 },
  { kind: "failed", reason: "Google Play did not answer. Nothing changed on your phone." },
  { kind: "unavailable", reason: "It needs Android 17, your phone has Android 16." },
]

export const Default: Story = {}

export const AllStates: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <div className="grid gap-8">
      {states.map((install) => (
        <StoreHeader key={JSON.stringify(install)} {...args} install={install} />
      ))}
    </div>
  ),
}

export const OnlyName: Story = { args: { maker: undefined, summary: undefined, meta: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={320}>
      <StoreHeader
        {...args}
        name={text.long}
        maker={text.unbroken}
        summary={text.unbroken}
        install={{ kind: "update", version: text.unbroken }}
      />
    </Narrow>
  ),
}

export const Loading: Story = { render: () => <StoreHeaderSkeleton /> }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StoreHeader {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StoreHeader {...args} />
    </LookGrid>
  ),
}
