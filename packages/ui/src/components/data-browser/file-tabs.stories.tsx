import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { FileTabs } from "./file-tabs"

const meta = {
  title: "Components/DataBrowser/FileTabs",
  component: FileTabs,
  args: {
    label: "Database files",
    files: [
      { name: "greenleaf.db", description: "2.1 MB" },
      { name: "offers_cache.db", description: "412 KB" },
      { name: "analytics.db", description: "96 KB" },
    ],
    defaultValue: "greenleaf.db",
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="w-full max-w-2xl rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof FileTabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithPanel: Story = {
  args: { children: <p className="p-3 text-sm text-muted-foreground">Tables of the selected file</p> },
}

export const Disabled: Story = {
  args: {
    files: [{ name: "greenleaf.db" }, { name: "locked.db", description: "Locked by the app", disabled: true }],
  },
}

export const ManyFiles: Story = {
  args: { files: many(14, (i) => ({ name: `search_fts_${i}.db` })), defaultValue: "search_fts_0.db" },
}

export const ZeroFiles: Story = { args: { files: [], defaultValue: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <FileTabs
        {...args}
        files={[{ name: `${text.unbroken}.db` }, { name: "short.db" }]}
        defaultValue={`${text.unbroken}.db`}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <FileTabs {...args} dir="rtl" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <FileTabs {...args} />
    </LookGrid>
  ),
}
