import { LookGrid, many, Narrow, samplePasses, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Car, Eye, Heart, Plus, TrainFront } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ActorTag } from "../vault/actor-tag"
import { PassView } from "./pass-view"

const [transit, gym, parking] = samplePasses

const meta = {
  title: "Components/Wallet/PassView",
  component: PassView,
  args: {
    name: parking?.name ?? "Parking · Zone B",
    subtitle: parking?.appName,
    color: parking?.color,
    logo: <Car />,
    value: parking?.value ?? "0:42",
    detail: parking?.detail,
    used: parking?.used,
    usedLabel: "Parking time used",
    live: true,
    fields: parking?.fields,
    actions: (
      <>
        <Button variant="primary" onClick={fn()}>
          <Plus aria-hidden />
          Extend 1 hour
        </Button>
        <Button variant="danger-ghost" onClick={fn()}>
          Stop parking
        </Button>
      </>
    ),
    source: (
      <>
        <ActorTag actor="agent" label="Built-in agent" size="sm" />
        <span>checks this every hour</span>
      </>
    ),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof PassView>

export default meta
type Story = StoryObj<typeof meta>

export const Parking: Story = {}

export const Gym: Story = {
  args: {
    name: gym?.name ?? "Gym membership",
    subtitle: gym?.appName,
    color: gym?.color,
    logo: <Heart />,
    value: gym?.value ?? "9 of 12",
    detail: gym?.detail,
    used: gym?.used,
    usedLabel: "Visits used",
    live: false,
    fields: gym?.fields,
    actions: (
      <Button variant="primary" onClick={fn()}>
        <Eye aria-hidden />
        Show entry code
      </Button>
    ),
  },
}

export const Transit: Story = {
  args: {
    name: transit?.name ?? "CityMove card",
    subtitle: transit?.appName,
    color: transit?.color,
    logo: <TrainFront />,
    value: transit?.value ?? "€7.40",
    detail: transit?.detail,
    used: undefined,
    live: false,
    fields: transit?.fields,
  },
}

export const NoFields: Story = { args: { fields: [], actions: undefined, source: undefined } }

export const ManyFields: Story = {
  args: { fields: many(20, (index) => ({ label: `Field ${index + 1}`, value: `Value ${index + 1}` })) },
}

export const LongText: Story = {
  args: {
    name: text.long,
    subtitle: text.unbroken,
    value: text.unbroken,
    detail: text.long,
    fields: [{ label: text.long, value: text.unbroken }],
  },
  render: (args) => (
    <Narrow width={260}>
      <PassView {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PassView {...args} name="موقف · المنطقة ب" detail="ينتهي الساعة 15:02" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PassView {...args} tone="stage" color={undefined} />
    </LookGrid>
  ),
}
