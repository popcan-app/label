import { LookGrid, Row } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { MailAccountDot, mailAccents } from "./mail-account-dot"

const meta = {
  title: "Components/Comms/MailAccountDot",
  component: MailAccountDot,
  args: { accent: "primary" },
} satisfies Meta<typeof MailAccountDot>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Accents: Story = {
  render: () => (
    <Row>
      {mailAccents.map((accent) => (
        <MailAccountDot key={accent} accent={accent} label={accent} />
      ))}
    </Row>
  ),
}

export const Faded: Story = {
  render: () => (
    <Row>
      {mailAccents.map((accent) => (
        <MailAccountDot key={accent} accent={accent} faded />
      ))}
    </Row>
  ),
}

export const Small: Story = { args: { size: "sm", accent: "agent" } }

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {mailAccents.map((accent) => (
          <MailAccountDot key={accent} accent={accent} />
        ))}
      </Row>
    </LookGrid>
  ),
}
