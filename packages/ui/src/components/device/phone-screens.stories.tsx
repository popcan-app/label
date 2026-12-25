import { LookGrid, many, Narrow, SampleScreen, sampleApp, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import {
  PhoneScreens,
  ScreenList,
  ScreenPreview,
  ScreenRequest,
  type PhoneScreenItem,
  type PhoneScreensMode,
} from "./phone-screens"

const screens: PhoneScreenItem[] = [
  { id: "own", title: "Your screen", app: "Greenleaf Market", color: "green", state: "own" },
  { id: "parcels", title: "Where are my parcels", app: "Parcelo", color: "amber", state: "working" },
  { id: "statement", title: "Download the statement", app: "Bankly", color: "teal", state: "needs-you" },
  { id: "digest", title: "Weekly digest", app: "Notewise", color: "yellow", state: "paused" },
  { id: "tickets", title: "Tickets for tomorrow", app: "RailGo", color: "emerald", state: "failed" },
  { id: "basket", title: "Order the weekly basket", app: "Greenleaf Market", color: "green", state: "done" },
]

const signedIn = <Button onClick={fn()}>I have signed in</Button>

const signIn = (
  <ScreenRequest title="Sign in on this screen" description="Then the agent carries on by itself." actions={signedIn} />
)

function Whole({
  mode,
  list = screens,
  start = "statement",
}: {
  mode?: PhoneScreensMode
  list?: readonly PhoneScreenItem[]
  start?: string
}) {
  const [chosen, setChosen] = useState(start)
  const screenList = useMemo(
    () => <ScreenList mode={mode} screens={list} value={chosen} onValueChange={setChosen} />,
    [mode, list, chosen],
  )
  const preview = useMemo(() => {
    const now = list.find((screen) => screen.id === chosen)
    return (
      now && (
        <ScreenPreview
          title={now.title}
          outline={now.state === "own" ? "none" : "agent"}
          onOpenTask={now.state === "own" ? undefined : fn()}
          request={now.state === "needs-you" ? signIn : undefined}
        >
          <SampleScreen paint={sampleApp("fjord").paint} title={now.app} />
        </ScreenPreview>
      )
    )
  }, [list, chosen])
  return <PhoneScreens mode={mode} list={screenList} preview={preview} />
}

const meta = {
  title: "Components/Device/PhoneScreens",
  component: PhoneScreens,
  subcomponents: { ScreenList, ScreenPreview, ScreenRequest },
  args: { list: null, preview: null },
  render: () => <Whole />,
} satisfies Meta<typeof PhoneScreens>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OwnScreen: Story = { render: () => <Whole start="own" /> }

export const NoTasks: Story = { render: () => <Whole start="own" list={screens.slice(0, 1)} /> }

export const NarrowRow: Story = { render: () => <Whole mode="narrow" /> }

export const Many: Story = {
  render: () => (
    <ScreenList
      screens={many(20, (index) => ({
        id: String(index),
        title: `Task ${index + 1}`,
        app: "Notewise",
        state: "working",
      }))}
      value="0"
      onValueChange={fn()}
    />
  ),
}

const longList = (
  <ScreenList
    mode="narrow"
    screens={[
      { id: "a", title: text.long, app: text.long, state: "needs-you" },
      { id: "b", title: text.unbroken, app: text.unbroken, state: "failed" },
    ]}
    value="a"
    onValueChange={fn()}
  />
)

const longAction = <Button onClick={fn()}>{text.long}</Button>

const longRequest = <ScreenRequest title={text.unbroken} description={text.long} actions={longAction} />

const longPreview = <ScreenPreview title={text.long} onOpenTask={fn()} request={longRequest} />

export const LongText: Story = {
  render: () => (
    <Narrow width={300}>
      <PhoneScreens mode="narrow" list={longList} preview={longPreview} />
    </Narrow>
  ),
}

export const LargeText: Story = {
  render: () => (
    <div data-density="large">
      <Whole />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Whole />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Whole mode="narrow" />
    </LookGrid>
  ),
}
