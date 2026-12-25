import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronDown, Circle, Grip, KeyRound, MicOff, Pause, X } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import {
  CallAction,
  CallActions,
  CallCard,
  CallFace,
  CallHead,
  CallSound,
  CallToggle,
  type CallCardProps,
} from "./call-card"

const dismiss = (
  <IconButton size="lg" label="Dismiss">
    <X aria-hidden />
  </IconButton>
)

const fold = (
  <IconButton size="lg" label="Make it small">
    <ChevronDown aria-hidden />
  </IconButton>
)

const keyIcon = <KeyRound />

const ringing = (
  <>
    <CallHead
      name="Marta Lind"
      face={<CallFace name="Marta Lind" ring="calling" />}
      status="Calls your Home line"
      detail="+49 30 5550123"
      end={dismiss}
    />
    <CallActions>
      <CallAction>Decline</CallAction>
      <CallAction variant="neutral">Answer</CallAction>
    </CallActions>
  </>
)

const live = (
  <>
    <CallHead
      name="Marta Lind"
      status={
        <span className="inline-flex items-center gap-2">
          <CallSound />
          <span className="tabular-nums">2:14</span>
        </span>
      }
      end={fold}
    />
    <div className="flex min-w-0 gap-2">
      <CallToggle label="Mute" icon={<MicOff />} on={false} />
      <CallToggle label="Hold" icon={<Pause />} on />
      <CallToggle label="Record" icon={<Circle />} on tone="danger" />
      <CallToggle label="Keys" icon={<Grip />} on={false} />
    </div>
    <CallActions>
      <CallAction variant="danger-ghost">Hang up</CallAction>
    </CallActions>
  </>
)

const meta = {
  title: "Components/Comms/CallCard",
  component: CallCard,
  args: { children: ringing },
} satisfies Meta<typeof CallCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Live: Story = { args: { children: live } }

export const Small: Story = {
  args: { children: <CallHead name="Marta Lind" status="2:14" onOpen={fn()} /> },
}

const onThePage = (args: CallCardProps) => (
  <div className="relative h-100 border border-dashed">
    <CallCard {...args} floating />
  </div>
)

export const Floating: Story = { render: onThePage }

export const FloatingOnANarrowScreen: Story = { render: onThePage, globals: { viewport: { value: "mobile1" } } }

export const Faces: Story = {
  render: () => (
    <Row>
      <CallFace name="Marta Lind" />
      <CallFace name="Marta Lind" ring="calling" />
      <CallFace name="Marta Lind" ring="working" />
      <CallFace name="Marta Lind" ring="left" left={0.4} />
      <CallFace name="" icon={keyIcon} />
    </Row>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={300}>
      <CallCard {...args}>
        <CallHead name={text.unbroken} status={text.long} detail={text.unbroken} end={dismiss} />
        <CallActions>
          <CallAction>{text.long}</CallAction>
          <CallAction variant="neutral">End and answer</CallAction>
        </CallActions>
      </CallCard>
    </Narrow>
  ),
}

export const RightToLeft: Story = { args: { dir: "rtl" } }

export const LargeText: Story = { args: { children: live }, globals: { density: "large" } }

export const Looks: Story = {
  render: () => (
    <LookGrid>
      <CallCard>{live}</CallCard>
    </LookGrid>
  ),
}
