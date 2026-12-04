import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ArtifactList, type SkillArtifact } from "./artifact-list"

const artifacts: SkillArtifact[] = [
  {
    id: "selectors",
    name: "selectors.json",
    sizeBytes: 1229,
    savedText: "Dec 3, 22:10",
    description: "Selectors that worked last time",
  },
  {
    id: "last-run",
    name: "last-run.json",
    sizeBytes: 96,
    savedText: "Today 14:02",
    description: "{ done: 6, total: 7 }",
  },
  {
    id: "failed",
    name: "failed-promo.png",
    sizeBytes: 90_112,
    savedText: "Today 14:03",
    description: "Screenshot when a tap failed",
  },
  {
    id: "tree",
    name: "offers-tree.xml",
    sizeBytes: 34_816,
    savedText: "Dec 1, 09:15",
    description: "UI tree of the Offers tab",
  },
  { id: "raw", name: "README", sizeBytes: 12 },
]

const meta = {
  title: "Components/Skills/ArtifactList",
  component: ArtifactList,
  args: { label: "Artifacts", artifacts, onOpen: fn(), onDownload: fn() },
  decorators: [(Story) => <div className="w-80 max-w-full">{Story()}</div>],
} satisfies Meta<typeof ArtifactList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ReadOnly: Story = { args: { onOpen: undefined, onDownload: undefined } }

export const Loading: Story = { args: { loading: true } }

export const Empty: Story = { args: { artifacts: [] } }

export const ManyCapped: Story = {
  args: {
    artifacts: many(40, (index) => ({ id: String(index), name: `shot-${index + 1}.png`, sizeBytes: 1000 * index })),
    maxItems: 12,
  },
}

export const LongText: Story = {
  args: {
    artifacts: [
      {
        id: "x",
        name: `${text.unbroken}.json`,
        sizeBytes: 5_000_000_000,
        savedText: text.short,
        description: text.long,
      },
    ],
  },
  render: (args) => (
    <Narrow width={220}>
      <ArtifactList {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    artifacts: [
      { id: "a", name: "المحددات.json", sizeBytes: 1229, savedText: "اليوم", description: "المحددات التي نجحت" },
    ],
  },
  render: (args) => (
    <div dir="rtl">
      <ArtifactList {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ArtifactList {...args} />
    </LookGrid>
  ),
}
