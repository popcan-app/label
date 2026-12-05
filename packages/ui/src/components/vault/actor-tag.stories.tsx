import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ActorIcon, ActorTag } from "./actor-tag"

const meta = {
  title: "Components/Vault/ActorTag",
  component: ActorTag,
  args: { actor: "agent" },
} satisfies Meta<typeof ActorTag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllActors: Story = {
  render: () => (
    <Row>
      <ActorTag actor="you" />
      <ActorTag actor="agent" label="Built-in agent" />
      <ActorTag actor="mcp" detail="Desktop client" />
      <ActorTag actor="skill" detail="greenleaf/login.ts" />
      <ActorTag actor="task" detail="Morning briefing" />
    </Row>
  ),
}

export const Small: Story = {
  args: { size: "sm", actor: "skill", detail: "greenleaf/budget.ts" },
}

export const LongAndUnbroken: Story = {
  render: () => (
    <Narrow width={180}>
      <Row>
        <ActorTag actor="skill" detail={text.long} />
        <ActorTag actor="mcp" detail={text.unbroken} />
      </Row>
    </Narrow>
  ),
}

export const HostileDetail: Story = {
  args: { actor: "mcp", detail: "‮gnp.exe<script>alert(1)</script>" },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        <ActorTag actor="you" label="أنت" />
        <ActorTag actor="agent" label="الوكيل" detail="مهمة الصباح" />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        <ActorTag actor="you" />
        <ActorTag actor="agent" />
        <ActorTag actor="mcp" />
        <ActorTag actor="skill" />
        <ActorTag actor="task" />
      </Row>
    </LookGrid>
  ),
}

export const Icons: Story = {
  render: () => (
    <Row>
      <ActorIcon actor="you" />
      <ActorIcon actor="agent" label="Built-in agent" />
      <ActorIcon actor="mcp" />
      <ActorIcon actor="skill" />
      <ActorIcon actor="task" />
    </Row>
  ),
}
