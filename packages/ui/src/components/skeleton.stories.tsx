import { LookGrid, many, Stack } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Skeleton } from "./skeleton"

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ListRows: Story = {
  render: () => (
    <Stack>
      {many(5, (i) => (
        <div key={i} className="flex items-center gap-2.5">
          <Skeleton className="size-7 rounded-md" />
          <div className="grid flex-1 gap-1.5">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-2.5 w-3/4" />
          </div>
        </div>
      ))}
    </Stack>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Stack>
        <Skeleton className="w-2/3" />
        <Skeleton />
      </Stack>
    </LookGrid>
  ),
}
