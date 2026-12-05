import type { Meta, StoryObj } from "@storybook/react-vite"
import { CanStudio } from "./can-studio"

const meta = {
  title: "Brand/Can",
  component: CanStudio,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
  render: (args) => <CanStudio key={JSON.stringify(args.initialState ?? {})} {...args} />,
} satisfies Meta<typeof CanStudio>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Plain: Story = {
  args: { initialState: { flavour: "solid", color: "#2F7BE5" } },
}

export const LongText: Story = {
  args: {
    initialState: {
      text: "SUPERCALIFRAGILISTICEXPI",
      lidText: "PNEUMONOULTRAMICROSCOPICSILICOVO",
      bottomText: "BEST BEFORE 31 12 2099 X",
    },
  },
}

export const EmptyText: Story = {
  args: { initialState: { text: "", lidText: "", bottomText: "" } },
}

export const FactoryNew: Story = {
  args: { initialState: { serial: 7 } },
}

export const MinimalWear: Story = {
  args: { initialState: { serial: 15 } },
}

export const FieldTested: Story = {
  args: { initialState: { serial: 5 } },
}
