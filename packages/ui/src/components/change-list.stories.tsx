import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { TextButton } from "./text-button"
import { ChangeGroup, ChangeItem } from "./change-list"
import { TextDiff } from "./data-display/text-diff"

const open = <TextButton>Open</TextButton>

const meta = {
  title: "Components/ChangeList",
  component: ChangeItem,
  args: { kind: "added", title: "Welcome note for new readers" },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof ChangeItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <ul className="grid gap-2">
      <ChangeItem {...args} action={open}>
        Section: intro · English, Spanish · from 10 Dec
      </ChangeItem>
    </ul>
  ),
}

export const Groups: Story = {
  render: () => (
    <div className="grid gap-5">
      <ChangeGroup title="Chapters" count={2}>
        <ChangeItem kind="added" title="Chapter 4: The harbour" action={open}>
          1,920 words · two illustrations
        </ChangeItem>
        <ChangeItem kind="changed" title="Chapter 2: The market" action={open}>
          <TextDiff before="The market opens at eight." after="The market opens at nine." />
        </ChangeItem>
      </ChangeGroup>
      <ChangeGroup title="Appendix" count={1}>
        <ChangeItem kind="removed" title="Old glossary" action={open} />
      </ChangeGroup>
    </div>
  ),
}

export const CustomLabels: Story = {
  render: () => (
    <ul className="grid gap-2">
      <ChangeItem kind="added" title="Recipe card" labels={{ added: "Added" }} />
    </ul>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow width={280}>
      <ChangeGroup title={text.long} count={1}>
        <ChangeItem kind="changed" title={text.unbroken} action={open}>
          {text.long}
        </ChangeItem>
      </ChangeGroup>
    </Narrow>
  ),
}

export const Many: Story = {
  render: () => (
    <ChangeGroup title="Pages" count={20}>
      {many(20, (index) => (
        <ChangeItem
          key={index}
          kind={index % 3 === 0 ? "removed" : index % 2 ? "changed" : "added"}
          title={`Page ${index + 1}`}
        />
      ))}
    </ChangeGroup>
  ),
}

export const Empty: Story = {
  render: () => <ChangeGroup title="Pages" count={0} />,
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <ChangeGroup title="Chapters" count={2}>
        <ChangeItem kind="added" title="Chapter 4" />
        <ChangeItem kind="changed" title="Chapter 2">
          <TextDiff before="Opens at eight." after="Opens at nine." />
        </ChangeItem>
      </ChangeGroup>
    </LookGrid>
  ),
}
