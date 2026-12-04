import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { ContactList, type ContactSummary } from "./contact-list"

const duplicate = (
  <Tag size="sm" tone="warn">
    Duplicate?
  </Tag>
)

const contacts: ContactSummary[] = [
  { id: "c1", name: "Mira Okafor", detail: "+1 555 0142", favorite: true },
  { id: "c2", name: "Jonas Berg", detail: "Example Studio", favorite: true },
  { id: "c3", name: "Café Example", detail: "Restaurant" },
  { id: "c4", name: "Dr. Lena Hart", detail: "Example Clinic" },
  { id: "c5", name: "Parcelo Courier", detail: "Parcelo" },
  { id: "c6", name: "Sam Rivera", detail: "+1 555 0163", badge: duplicate },
  { id: "c7", name: "Sam R.", detail: "+1 555 0163" },
  { id: "c8", name: "Yuki Tanaka", detail: "+81 90 0000 0000" },
  { id: "c9", name: "Ahmed Haddad", detail: "+1 555 0128" },
  { id: "c10", name: "+1 555 0188", detail: "Unknown" },
]

const meta = {
  title: "Components/Comms/ContactList",
  component: ContactList,
  args: { label: "Contacts", contacts, selectedId: "c2", onSelect: fn() },
  decorators: [(Story) => <div className="w-72 max-w-full rounded-xl bg-sidebar">{Story()}</div>],
} satisfies Meta<typeof ContactList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Paging: Story = { args: { hasMore: true, onLoadMore: fn(), summary: "10 of 412" } }

export const Loading: Story = { args: { state: "loading" } }

export const Error: Story = { args: { state: "error", error: "The address book did not answer.", onRetry: fn() } }

export const Empty: Story = {
  args: { contacts: [], emptyTitle: "No contacts match", emptyDescription: "Try a name, a company or a number." },
}

export const Many: Story = {
  args: {
    maxItems: 100,
    hasMore: true,
    onLoadMore: fn(),
    contacts: many(400, (i) => ({
      id: `p${i}`,
      name: `${String.fromCharCode(65 + (i % 26))}person ${i + 1}`,
      detail: `+1 555 ${String(1000 + i)}`,
    })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <ContactList
        {...args}
        contacts={[
          { id: "l", name: text.long, detail: text.long, badge: duplicate },
          { id: "u", name: text.unbroken, detail: text.unbroken, favorite: true },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ContactList
        {...args}
        locale="ar"
        favoritesLabel="المفضلة"
        selectedId="a1"
        contacts={[
          { id: "a1", name: "ليلى حداد", detail: "+1 555 0142", favorite: true },
          { id: "a2", name: "أحمد", detail: "+1 555 0128" },
          { id: "a3", name: "بشير", detail: "+1 555 0129" },
        ]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ContactList {...args} contacts={contacts.slice(0, 5)} />
    </LookGrid>
  ),
}
