import { LookGrid, many, Narrow, sampleStoreText, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ReleaseNotes, StoreText } from "./store-text"

const meta = {
  title: "Components/Apps/StoreText",
  component: StoreText,
  args: { content: sampleStoreText, limit: 160 },
} satisfies Meta<typeof StoreText>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const Short: Story = { args: { content: "Notes that stay on your phone." } }

export const Blocks: Story = {
  args: {
    limit: 2000,
    content: [
      { type: "heading", text: "What it does" },
      { type: "paragraph", text: "Keeps your household budget on the phone." },
      { type: "list", items: ["Accounts and budgets", "Charts by month", "Export to a file"] },
      { type: "list", ordered: true, items: ["Add an account", "Add the first expense"] },
    ],
  },
}

export const MarkupIsText: Story = {
  args: { content: "<img src=x onerror=alert(1)> <b>This stays plain text</b>" },
}

export const NoText: Story = {
  render: () => (
    <div className="grid gap-2">
      <StoreText content="" />
      <p className="text-sm text-muted-foreground">An empty description draws nothing above this line.</p>
    </div>
  ),
}

export const Many: Story = {
  args: {
    content: many(150, (index) => ({ type: "paragraph" as const, text: `Paragraph ${index + 1}. ${text.long}` })),
  },
}

export const LongText: Story = {
  render: () => (
    <Narrow>
      <StoreText content={`${text.unbroken}${text.unbroken}\n\n${text.long}`} />
    </Narrow>
  ),
}

export const Release: Story = {
  render: () => (
    <div className="grid gap-4">
      <ReleaseNotes content={["Rain alerts 15 minutes earlier", "Widget with the next three hours"]} />
      <ReleaseNotes size="sm" content={"- Sort notes by colour\n- New translations\n- Fixes"} maxItems={2} />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <StoreText {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <StoreText {...args} />
    </LookGrid>
  ),
}
