import { LookGrid, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ContactAvatar } from "./contact-avatar"

const meta = {
  title: "Components/Comms/ContactAvatar",
  component: ContactAvatar,
  args: { name: "Mira Okafor" },
} satisfies Meta<typeof ContactAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <ContactAvatar {...args} size="sm" />
      <ContactAvatar {...args} size="md" />
      <ContactAvatar {...args} size="lg" />
      <ContactAvatar {...args} size="xl" />
    </Row>
  ),
}

const names = ["Mira Okafor", "Jonas Berg", "Dr. Lena Hart", "Sam R.", "Yuki Tanaka", "Ahmed Haddad", "Café Example"]

export const Tints: Story = {
  render: () => (
    <Row>
      {names.map((name) => (
        <ContactAvatar key={name} name={name} label={name} />
      ))}
    </Row>
  ),
}

export const NoLetters: Story = { args: { name: "+1 555 0188" } }

export const Empty: Story = { args: { name: "" } }

export const LongAndUnbroken: Story = {
  render: () => (
    <Row>
      <ContactAvatar name={text.long} />
      <ContactAvatar name={text.unbroken} />
    </Row>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        <ContactAvatar name="ليلى حداد" size="lg" />
        <ContactAvatar name="יעל כהן" size="lg" />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ContactAvatar {...args} size="lg" />
    </LookGrid>
  ),
}
