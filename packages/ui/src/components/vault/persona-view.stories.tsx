import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import type { Persona, PersonaList } from "./persona"
import { emptyPersona, samplePersona } from "@popcan/storybook-kit"
import { PersonaView } from "./persona-view"

const meta = {
  title: "Components/Vault/PersonaView",
  component: PersonaView,
  args: { persona: samplePersona, onCopy: fn(), onChange: fn(), onAdd: fn(), formatBirthday: () => "Apr 12, 1990" },
  decorators: [(Story) => <div className="max-w-lg">{Story()}</div>],
} satisfies Meta<typeof PersonaView>

export default meta
type Story = StoryObj<typeof meta>

export const View: Story = {}

export const Copied: Story = { args: { copiedKey: "emails:e1" } }

export const Edit: Story = { args: { editing: true } }

export const EditWithErrors: Story = {
  args: {
    editing: true,
    errors: {
      "emails:e2": "This doesn't look like an email address.",
      "addresses:a1.postalCode": "Postal codes here have 5 digits.",
    },
  },
}

export const EditDisabled: Story = { args: { editing: true, disabled: true } }

export const Empty: Story = { args: { persona: emptyPersona } }

export const EmptyEdit: Story = { args: { persona: emptyPersona, editing: true } }

const crowded: Persona = {
  ...samplePersona,
  emails: many(12, (index) => ({ id: `e${index}`, label: `Alias ${index + 1}`, value: `alias-${index}@example.com` })),
}

export const ManyItems: Story = { args: { persona: crowded } }

const long: Persona = {
  name: text.long,
  emails: [{ id: "e1", label: text.long, value: `${text.unbroken}@example.com` }],
  phones: [{ id: "p1", value: text.unbroken }],
  addresses: [{ id: "a1", street: text.long, city: text.unbroken, country: "Exampleland" }],
  extra: [{ id: "x1", label: "Note", value: text.unbroken, sensitive: true }],
}

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow width={260}>
      <PersonaView {...args} persona={long} />
    </Narrow>
  ),
}

export const LongTextEditNarrow: Story = {
  render: (args) => (
    <Narrow width={300}>
      <PersonaView {...args} persona={long} editing />
    </Narrow>
  ),
}

const arabic: Persona = {
  name: "أليكس مثال",
  emails: [{ id: "e1", label: "المنزل", value: "alex@example.com" }],
  phones: [{ id: "p1", label: "الجوال", value: "+1 555 0134" }],
  addresses: [{ id: "a1", street: "شارع المثال ٢٢١", city: "مدينة الاختبار", country: "بلد المثال" }],
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-4">
      <PersonaView {...args} persona={arabic} />
      <PersonaView {...args} persona={arabic} editing />
    </div>
  ),
}

let counter = 0

function EditingDemo() {
  const [persona, setPersona] = useState<Persona>(samplePersona)
  const [editing, setEditing] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)
  const add = (list: PersonaList) => {
    counter += 1
    const id = `new-${counter}`
    if (list === "addresses") setPersona({ ...persona, addresses: [...persona.addresses, { id, street: "" }] })
    else if (list === "extra") setPersona({ ...persona, extra: [...(persona.extra ?? []), { id, value: "" }] })
    else setPersona({ ...persona, [list]: [...persona[list], { id, value: "" }] })
  }
  return (
    <div className="grid gap-3">
      <button type="button" className="justify-self-start text-sm underline" onClick={() => setEditing(!editing)}>
        {editing ? "Done" : "Edit"}
      </button>
      <PersonaView
        persona={persona}
        editing={editing}
        onChange={setPersona}
        onAdd={add}
        onCopy={(_, key) => setCopied(key)}
        copiedKey={copied}
      />
    </div>
  )
}

export const Interactive: Story = { render: () => <EditingDemo /> }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <PersonaView {...args} />
    </LookGrid>
  ),
}
