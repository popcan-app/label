import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { NotesList, type AgentNote } from "./notes-list"

const notes: AgentNote[] = [
  { id: "1", text: "The owner prefers Greenleaf for groceries.", time: "Dec 2", source: "Chat" },
  { id: "2", text: "Answer in Russian, keep messages short.", pinned: true, source: "Your rules" },
  { id: "3", text: "Parcels usually arrive between 16:00 and 18:00.", time: "Nov 30", source: "Track parcels" },
  { id: "4", text: "Old delivery address on Example Street.", cleared: true, time: "Nov 12" },
]

const meta = {
  title: "Components/Agent/NotesList",
  component: NotesList,
  args: { notes, onPinChange: fn(), onClear: fn(), onRestore: fn(), onClearAll: fn(), onLoadMore: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof NotesList>

export default meta
type Story = StoryObj<typeof meta>

const empty = <Empty title="No notes" description="The agent writes notes here as it learns." />

export const Default: Story = {}

export const ClearingAll: Story = { args: { clearingAll: true } }

export const ReadOnly: Story = {
  args: { onPinChange: undefined, onClear: undefined, onRestore: undefined, onClearAll: undefined },
}

export const ManyCapped: Story = {
  args: {
    maxItems: 30,
    hasMore: true,
    notes: many(100, (index): AgentNote => ({ id: `n${index}`, text: `Note ${index + 1}`, pinned: index % 17 === 0 })),
  },
}

export const NoNotes: Story = { args: { notes: [], empty } }

export const HostileText: Story = {
  args: {
    notes: [{ id: "h", text: "<img src=x onerror=alert(1)>\n<script>alert(1)</script>\u202eevil", source: "<b>x</b>" }],
  },
}

export const LongText: Story = {
  args: { notes: [{ id: "l", text: `${text.long} ${text.unbroken}`, source: text.unbroken, pinned: true }] },
  render: (args) => (
    <Narrow width={240}>
      <NotesList {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    notes: [
      { id: "r", text: "يفضل المالك متجر Greenleaf", pinned: true },
      { id: "r2", text: "عنوان قديم", cleared: true },
    ],
  },
  render: (args) => (
    <div dir="rtl">
      <NotesList {...args} />
    </div>
  ),
}

function NotesDemo() {
  const [list, setList] = useState(notes)
  const update = (id: string, change: Partial<AgentNote>) =>
    setList((current) => current.map((note) => (note.id === id ? { ...note, ...change } : note)))
  return (
    <NotesList
      notes={list}
      onPinChange={(id, pinned) => update(id, { pinned })}
      onClear={(id) => update(id, { cleared: true, pinned: false })}
      onRestore={(id) => update(id, { cleared: false })}
      onClearAll={() => setList((current) => current.map((note) => (note.pinned ? note : { ...note, cleared: true })))}
    />
  )
}

export const Interactive: Story = { render: () => <NotesDemo /> }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NotesList {...args} />
    </LookGrid>
  ),
}
