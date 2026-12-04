import { LookGrid, many, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, ShieldAlert } from "lucide-react"
import { Pill, Tag } from "./tag"

const meta = {
  title: "Components/Tag",
  component: Tag,
  args: { children: "Sensitive" },
  argTypes: {
    tone: { control: "select", options: ["neutral", "primary", "agent", "ok", "warn", "danger", "outline"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
    shape: { control: "inline-radio", options: ["tag", "pill"] },
  },
} satisfies Meta<typeof Tag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const tones = ["neutral", "primary", "agent", "ok", "warn", "danger", "outline"] as const

export const Tones: Story = {
  render: () => (
    <Row>
      {tones.map((tone) => (
        <Tag key={tone} tone={tone}>
          {tone}
        </Tag>
      ))}
    </Row>
  ),
}

export const Pills: Story = {
  render: () => (
    <Row>
      {tones.map((tone) => (
        <Pill key={tone} tone={tone} size="sm">
          {tone}
        </Pill>
      ))}
    </Row>
  ),
}

export const WithIcon: Story = {
  render: () => (
    <Row>
      <Tag tone="warn">
        <ShieldAlert aria-hidden />
        Sensitive
      </Tag>
      <Pill tone="agent">
        <Bot aria-hidden />
        Made by an agent
      </Pill>
    </Row>
  ),
}

export const ManyAndLong: Story = {
  render: () => (
    <Narrow width={220}>
      <Row>
        <Tag>{text.long}</Tag>
        <Tag tone="primary">{text.unbroken}</Tag>
        {many(8, (i) => (
          <Pill key={i} size="sm">{`label-${i}`}</Pill>
        ))}
      </Row>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        <Tag tone="warn">حساس</Tag>
        <Pill tone="ok">متصل</Pill>
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {tones.map((tone) => (
          <Tag key={tone} tone={tone}>
            {tone}
          </Tag>
        ))}
      </Row>
    </LookGrid>
  ),
}
