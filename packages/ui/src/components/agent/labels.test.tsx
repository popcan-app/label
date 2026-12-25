import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AgentStatusStrip,
  agentStatusStripLabels,
  BackendCard,
  backendCardLabels,
  ChatComposer,
  chatComposerLabels,
  ChatThread,
  chatThreadLabels,
  ComposerPicker,
  composerPickerLabels,
  DeviceCode,
  deviceCodeLabels,
  markdownViewLabels,
  NotesList,
  notesListLabels,
  ObservationList,
  observationListLabels,
  TaskTimeline,
  taskTimelineLabels,
  ToolCall,
  toolCallLabels,
  waitingRowLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  waitingRowLabels,
  agentStatusStripLabels,
  backendCardLabels,
  chatComposerLabels,
  chatThreadLabels,
  composerPickerLabels,
  deviceCodeLabels,
  markdownViewLabels,
  notesListLabels,
  observationListLabels,
  taskTimelineLabels,
  toolCallLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

describe("agent labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<AgentStatusStrip enabled onEnabledChange={noop} />)).toContain(agentStatusStripLabels.enabledLabel)
    expect(html(<BackendCard name="Local model" status="connected" isDefault />)).toContain(
      backendCardLabels.defaultLabel,
    )
    expect(html(<ChatComposer onSend={noop} />)).toContain(chatComposerLabels.sendLabel)
    expect(html(<ComposerPicker options={[]} value="" onValueChange={noop} />)).toContain(composerPickerLabels.label)
    expect(html(<ChatThread messages={[{ id: "m1", role: "agent", text: "Hello" }]} />)).toContain(
      chatThreadLabels.agentLabel,
    )
    expect(
      html(<DeviceCode userCode="ABCD1234" verificationUrl="https://example.com/device" expiresAt={60_000} now={0} />),
    ).toContain(deviceCodeLabels.instruction)
    expect(html(<NotesList notes={[{ id: "n1", text: "Prefers tea" }]} />)).toContain(notesListLabels.label)
    expect(html(<ObservationList items={[{ id: "o1", title: "Opened settings" }]} />)).toContain(
      observationListLabels.label,
    )
    expect(html(<TaskTimeline steps={[{ id: "s1", title: "Open the app", status: "done" }]} />)).toContain(
      taskTimelineLabels.label,
    )
    expect(html(<ToolCall name="tap" status="ok" args={{ x: 1 }} defaultOpen />)).toContain(toolCallLabels.argsLabel)
  })
})
