import { LookGrid, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Smartphone, Type } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { Field } from "../field"
import { Input } from "../input"
import { StepTrack } from "../step-track"
import { SplitFrame } from "./split-frame"

const stage = (
  <div className="grid h-full place-items-center bg-brand-soft text-brand">
    <Smartphone aria-hidden className="size-24" strokeWidth={1} />
  </div>
)

const footer = (
  <>
    <Button variant="neutral" size="lg">
      Continue
    </Button>
    <Button variant="ghost" size="lg">
      Finish later
    </Button>
  </>
)

const display = (
  <Button variant="ghost" size="lg">
    <Type aria-hidden />
    Display
  </Button>
)

const progress = (
  <StepTrack
    steps={[
      { id: "phone", label: "Phone" },
      { id: "agent", label: "Agent" },
      { id: "address", label: "Address" },
    ]}
    current={1}
  />
)

const meta = {
  title: "Components/Shell/SplitFrame",
  component: SplitFrame,
  args: {
    step: "name",
    title: "What should we call your server?",
    description: "You see this name in the sidebar and in notifications.",
    brand: <span className="text-md font-semibold">Popcan</span>,
    stage,
    footer,
    end: display,
    className: "h-150",
    children: (
      <Field label="Name">
        <Input defaultValue="Home lab" />
      </Field>
    ),
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SplitFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InTheMiddle: Story = { args: { onBack: fn(), progress } }

export const SignIn: Story = {
  args: {
    width: "sm",
    end: undefined,
    title: "Welcome back",
    description: "Sign in to lab.example.net",
    footer: <span className="truncate text-sm text-muted-foreground">lab.example.net</span>,
  },
}

export const WithoutStage: Story = { args: { stage: undefined } }

export const LongText: Story = { args: { title: `${text.long} ${text.unbroken}`, description: text.long } }

export const NarrowScreen: Story = {
  args: { onBack: fn(), progress },
  globals: { viewport: { value: "mobile1" } },
}

export const RightToLeft: Story = { args: { dir: "rtl", onBack: fn(), title: "ما اسم خادمك؟" } }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  parameters: {
    a11y: {
      config: {
        rules: [
          { id: "landmark-main-is-top-level", enabled: false },
          { id: "landmark-no-duplicate-main", enabled: false },
          { id: "landmark-unique", enabled: false },
        ],
      },
    },
  },
  render: (args) => (
    <LookGrid>
      <SplitFrame {...args} className="h-100" />
    </LookGrid>
  ),
}
