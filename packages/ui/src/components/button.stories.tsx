import { LookGrid, Narrow, Row, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, Plus, Power, Trash2 } from "lucide-react"
import { fn } from "storybook/test"
import { Button, IconButton } from "./button"

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Open", onClick: fn() },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "flat",
        "neutral",
        "brand",
        "agent",
        "danger",
        "ghost",
        "quiet",
        "danger-ghost",
      ],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tilt: { control: { type: "range", min: 0, max: 12, step: 0.5 } },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <Row>
      <Button {...args} variant="primary">
        Primary
      </Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="brand">
        Brand
      </Button>
      <Button {...args} variant="agent">
        Agent
      </Button>
      <Button {...args} variant="danger">
        Remove
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="quiet">
        Quiet
      </Button>
      <Button {...args} variant="danger-ghost">
        Stop
      </Button>
    </Row>
  ),
}

export const Neutral: Story = {
  args: { variant: "neutral", children: "Start" },
  render: (args) => (
    <Stack>
      <Row>
        <Button {...args} size="sm" />
        <Button {...args} />
        <Button {...args} size="lg" />
        <Button {...args} disabled />
        <Button {...args} loading />
      </Row>
      <Narrow>
        <Button {...args}>{text.long}</Button>
      </Narrow>
      <div dir="rtl">
        <Button {...args}>ابدأ</Button>
      </div>
      <LookGrid>
        <Button {...args} />
      </LookGrid>
    </Stack>
  ),
}

export const RowActions: Story = {
  render: (args) => (
    <Row>
      <Button {...args} size="sm" variant="flat">
        Open Stash
      </Button>
      <Button {...args} size="sm" variant="ghost">
        Make default
      </Button>
      <Button {...args} size="sm" variant="danger-ghost">
        Revoke
      </Button>
      <Button {...args} size="sm" variant="danger-ghost" disabled title="No data">
        Clear data
      </Button>
    </Row>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg" variant="primary">
        Large
      </Button>
    </Row>
  ),
}

export const WithIcon: Story = {
  render: (args) => (
    <Row>
      <Button {...args} variant="primary">
        <Plus aria-hidden />
        New device
      </Button>
      <Button {...args}>
        <Camera aria-hidden />
        Take snapshot
      </Button>
    </Row>
  ),
}

export const IconOnly: Story = {
  render: () => (
    <Row>
      <IconButton label="Power" onClick={fn()}>
        <Power aria-hidden />
      </IconButton>
      <IconButton label="Take snapshot" onClick={fn()}>
        <Camera aria-hidden />
      </IconButton>
      <IconButton label="Show inspector" aria-pressed onClick={fn()}>
        <Camera aria-hidden />
      </IconButton>
      <IconButton label="Remove device" variant="danger-ghost" onClick={fn()}>
        <Trash2 aria-hidden />
      </IconButton>
      <IconButton label="New device" variant="secondary" size="lg" onClick={fn()}>
        <Plus aria-hidden />
      </IconButton>
    </Row>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <Row>
      <Button {...args} variant="primary" disabled>
        Update
      </Button>
      <Button {...args} disabled>
        Restore
      </Button>
      <IconButton label="Power" disabled>
        <Power aria-hidden />
      </IconButton>
    </Row>
  ),
}

export const Loading: Story = {
  args: { loading: true, variant: "primary", children: "Updating" },
}

export const LongLabel: Story = {
  render: (args) => (
    <Stack>
      <Narrow>
        <Button {...args} variant="primary">
          {text.long}
        </Button>
      </Narrow>
      <Narrow width={160}>
        <Button {...args}>{text.unbroken}</Button>
      </Narrow>
    </Stack>
  ),
}

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="secondary">
      <a href="#device">Open device</a>
    </Button>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Row>
        <Button {...args} variant="primary">
          Primary
        </Button>
        <Button {...args}>Secondary</Button>
        <Button {...args} variant="agent">
          Agent
        </Button>
        <IconButton label="Power">
          <Power aria-hidden />
        </IconButton>
      </Row>
    </LookGrid>
  ),
}
