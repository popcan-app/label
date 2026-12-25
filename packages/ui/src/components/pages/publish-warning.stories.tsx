import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { PublishWarning, RightsList, type PageRight } from "./publish-warning"

const rights: PageRight[] = [
  { id: "calendar", label: "Read your calendar", detail: "Only free and busy times" },
  { id: "mail", label: "Send mail and SMS", detail: "Up to 20 a day" },
  { id: "net", label: "Open these addresses", hosts: ["api.example.net", "maps.example.net"] },
]

const meta = {
  title: "Components/Pages/PublishWarning",
  component: PublishWarning,
  args: {
    rights,
    children: (
      <>
        <p className="font-medium">Every visitor can read the code of this page, with every text and value in it.</p>
        <p>Read it once more before you share the address.</p>
      </>
    ),
  },
  decorators: [(Story) => <div className="max-w-180">{Story()}</div>],
} satisfies Meta<typeof PublishWarning>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoRights: Story = { args: { rights: [] } }

export const ManyRights: Story = {
  args: { rights: many(14, (index) => ({ id: `r${index}`, label: `Use skill ${index + 1}` })) },
}

export const RightsAlone: Story = { render: (args) => <RightsList rights={args.rights} /> }

export const LongText: Story = {
  args: { rights: [{ id: "a", label: text.unbroken, detail: text.long, hosts: [text.unbroken] }] },
  render: (args) => (
    <Narrow width={320}>
      <PublishWarning {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = { args: { dir: "rtl" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <PublishWarning {...args} />
    </LookGrid>
  ),
}
