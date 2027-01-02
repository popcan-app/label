import { LookGrid, Narrow, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { MarkdownView } from "./markdown-view"

const reply = [
  "## Offers this week",
  "Greenleaf has **1 L milk for €0.99** with the *dairy promo*, until Sunday.",
  "",
  "1. Open [the offer](https://shop.example/offers/milk)",
  "2. Tap **Activate**",
  "   - it stays active for `7` days",
  "",
  "> The market app has no milk offer this week.",
  "",
  "```ts",
  'export const forecast = source({ every: "30m" }, async ({ config }) => {',
  "  const r = await fetch(`https://api.example.com/v1?lat=${config.lat}`)",
  "  return { temp: Math.round((await r.json()).temp) }",
  "})",
  "```",
].join("\n")

const meta = {
  title: "Components/Agent/MarkdownView",
  component: MarkdownView,
  args: { text: reply, onCopyCode: fn() },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof MarkdownView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CodeCopied: Story = {
  args: {
    copiedCode: [
      'export const forecast = source({ every: "30m" }, async ({ config }) => {',
      "  const r = await fetch(`https://api.example.com/v1?lat=${config.lat}`)",
      "  return { temp: Math.round((await r.json()).temp) }",
      "})",
    ].join("\n"),
  },
}

export const HeadingsFromH2: Story = {
  args: { headingAs: "h2" },
}

export const Languages: Story = {
  parameters: repeatedLandmarks,
  args: {
    text: [
      "```sql",
      "select count(*) n from docs where code is not null",
      "```",
      "```sh",
      "curl -fsSL https://install.example.com/install.sh | sh",
      "```",
      "```yaml",
      "name: popcan\nport: 8080",
      "```",
      "```brainfuck",
      "++[>+<-]",
      "```",
    ].join("\n"),
  },
}

export const HostileText: Story = {
  args: {
    text: "<script>alert(1)</script>\n\n![a cat](https://x.example/p.png)\n\n[your bank](javascript:alert(1)) and [login](https://evil.example/login)",
  },
}

export const Empty: Story = {
  args: { text: "" },
}

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow>
      <MarkdownView
        {...args}
        text={`# ${text.long}\n\n${text.long} ${text.unbroken}\n\n- ${text.unbroken}\n\n| Film | Notes | Length |\n| --- | --- | ---: |\n| Lake 2026 | ${text.unbroken} | 62 min |`}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <MarkdownView {...args} text={"## العروض\n\nالحليب بسعر **0.99** يورو\n\n- [المتجر](https://shop.example)"} />
    </div>
  ),
}

export const AllLooks: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <LookGrid>
      <MarkdownView {...args} />
    </LookGrid>
  ),
}
