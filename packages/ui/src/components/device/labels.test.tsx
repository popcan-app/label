import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  CameraInputCard,
  cameraInputCardLabels,
  DeviceStatePill,
  deviceStateLabels,
  keyboardModeLabels,
  screenListLabels,
  screenPreviewLabels,
  StageBadge,
  stageBadgeLabels,
  StageControls,
  stageControlsLabels,
  StageOverlay,
  stageOverlayLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  cameraInputCardLabels,
  deviceStateLabels,
  keyboardModeLabels,
  screenListLabels,
  screenPreviewLabels,
  stageBadgeLabels,
  stageControlsLabels,
  stageOverlayLabels,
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

describe("device labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<CameraInputCard mode="test-card" onModeChange={noop} status="idle" />)).toContain(
      cameraInputCardLabels.title,
    )
    expect(html(<DeviceStatePill state="online" />)).toContain(deviceStateLabels.online)
    expect(html(<StageBadge driver="you" />)).toContain(stageBadgeLabels.you)
    expect(html(<StageBadge driver="agent" />)).toContain(stageBadgeLabels.agent("", stageBadgeLabels.activity))
    expect(html(<StageControls onBack={noop} />)).toContain(`aria-label="${stageControlsLabels.label}"`)
    expect(html(<StageOverlay state="asleep" onWake={noop} />)).toContain(stageOverlayLabels.wakeLabel)
    expect(html(<StageOverlay state="connecting" />)).toContain(stageOverlayLabels.title.connecting)
  })
})
