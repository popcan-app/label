import type { Meta, StoryObj } from "@storybook/react-vite"
import { Folder } from "lucide-react"
import { fn } from "storybook/test"
import { AsyncView } from "./async-view"
import { Empty } from "./empty"
import { LoadError } from "./load-error"

const folderIcon = <Folder />

const meta = {
  title: "Components/AsyncView",
  component: AsyncView,
  args: {
    status: "loading",
    error: <LoadError description="The device did not answer in time." onRetry={fn()} />,
    empty: <Empty icon={folderIcon} title="This folder is empty" />,
    children: <p className="text-sm">shopping-list.md, trip-plan.txt, statement-2026-11.pdf</p>,
  },
  argTypes: { status: { control: "inline-radio", options: ["loading", "error", "empty", "ready"] } },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof AsyncView>

export default meta
type Story = StoryObj<typeof meta>

export const Loading: Story = {}
export const Failed: Story = { args: { status: "error" } }
export const NothingYet: Story = { args: { status: "empty" } }
export const Ready: Story = { args: { status: "ready" } }
