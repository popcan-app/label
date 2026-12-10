import { describe, expect, test } from "bun:test"
import {
  agentName,
  badgeText,
  deviceStateDot,
  deviceStateLabels,
  frameRatio,
  isTransition,
  screenWidth,
  type DeviceKind,
  type DeviceState,
} from "./device-state"
import { disabledReason, labelFor } from "./stage-controls-state"
import { stageBadgeLabels } from "./stage-badge"

describe("frameRatio", () => {
  test.each([
    [{ kind: "phone" as const }, 9 / 19.5],
    [{ kind: "phone" as const, orientation: "landscape" as const }, 19.5 / 9],
    [{ kind: "tablet" as const }, 4 / 3],
    [{ kind: "tablet" as const, orientation: "portrait" as const }, 3 / 4],
    [{ kind: "phone" as const, aspectRatio: 0.5 }, 0.5],
    [{ kind: "phone" as const, aspectRatio: 1000 }, 5],
    [{ kind: "phone" as const, aspectRatio: 0.001 }, 0.2],
    [{ kind: "phone" as const, aspectRatio: Number.NaN }, 9 / 19.5],
    [{ kind: "phone" as const, aspectRatio: -1 }, 9 / 19.5],
    [{ kind: "tablet" as const, aspectRatio: Number.POSITIVE_INFINITY }, 4 / 3],
    [{ kind: "phone" as const, aspectRatio: 0 }, 9 / 19.5],
  ])("%j", (input, expected) => {
    expect(frameRatio(input)).toBeCloseTo(expected, 6)
  })
})

function layout(kind: DeviceKind, ratio: number, box: { width: number; height: number }) {
  const terms = /^min\(100cqw - ([\d.]+)rem, ([\d.]+)rem, \(100cqh - ([\d.]+)rem\) \* ([\d.]+)\)$/.exec(
    screenWidth(kind, ratio),
  )
  if (!terms) throw new Error(screenWidth(kind, ratio))
  const [side = 0, max = 0, ends = 0, scale = 0] = terms.slice(1).map(Number)
  const width = Math.min(box.width - side * 16, max * 16, (box.height - ends * 16) * scale)
  return { width, height: width / ratio }
}

describe("screenWidth", () => {
  const bezel = 20
  const maxFrame: Record<DeviceKind, number> = { phone: 300, tablet: 460 }

  const boxes = [
    { width: 900, height: 1400 },
    { width: 900, height: 500 },
    { width: 260, height: 900 },
    { width: 320, height: 240 },
  ]
  const ratios: [DeviceKind, number][] = [
    ["phone", 1080 / 2400],
    ["phone", 2400 / 1080],
    ["phone", frameRatio({ kind: "phone" })],
    ["tablet", 2560 / 1600],
    ["tablet", 1600 / 2560],
    ["tablet", frameRatio({ kind: "tablet" })],
    ["phone", 0.2],
    ["phone", 5],
  ]

  test.each(ratios)("%s %p: the bezel around the screen fits the box and touches one limit", (kind, ratio) => {
    for (const box of boxes) {
      const screen = layout(kind, ratio, box)
      const slack = [
        box.width - (screen.width + bezel),
        maxFrame[kind] - (screen.width + bezel),
        box.height - (screen.height + bezel),
      ]
      expect(Math.min(...slack)).toBeCloseTo(0, 1)
    }
  })

  test("a 1080 x 2400 phone at full width has a 280 x 622.2 screen", () => {
    const screen = layout("phone", 1080 / 2400, { width: 900, height: 1400 })
    expect(screen.width).toBe(280)
    expect(screen.height).toBeCloseTo(622.22, 2)
  })
})

describe("device states", () => {
  const states: DeviceState[] = ["asleep", "waking", "online", "sleeping", "failed"]

  test("every state has a label, a dot and a transition flag", () => {
    expect(states.map((state) => [deviceStateLabels[state], deviceStateDot(state), isTransition(state)])).toEqual([
      ["Asleep", "off", false],
      ["Waking up", "ok", true],
      ["Online", "ok", false],
      ["Going to sleep", "off", true],
      ["Failed", "error", false],
    ])
  })
})

describe("agentName", () => {
  test.each([
    [undefined, ""],
    ["", ""],
    ["  Errand runner  ", "Errand runner"],
    ["\u202Eevil\u202C", "evil"],
    ["a\u2066b\u2069c\u200Fd", "abcd"],
    ["x\u061Cy\u2028z\u2029w", "xyzw"],
    ["bell\u0007tab\tnew\nline\u0085", "belltabnewline"],
    ["<img src=x onerror=alert(1)>", "<img src=x onerror=alert(1)>"],
    ["x".repeat(80), "x".repeat(80)],
    ["x".repeat(81), `${"x".repeat(80)}…`],
    ["😀".repeat(100), `${"😀".repeat(80)}…`],
  ])("%p", (input, expected) => {
    expect(agentName(input)).toBe(expected)
  })
})

describe("badgeText", () => {
  test.each([
    ["agent" as const, "Errand runner", "is tapping", "Agent · Errand runner is tapping"],
    ["agent" as const, "", "is typing", "Agent is typing"],
    ["you" as const, "Errand runner", "is tapping", "You are in control"],
  ])("%s %p", (driver, agent, activity, expected) => {
    expect(badgeText(driver, agent, activity, stageBadgeLabels)).toBe(expected)
  })
})

describe("disabledReason", () => {
  test.each([
    ["handled, nothing disabled", undefined, undefined, true, undefined],
    ["unhandled is disabled without a reason", undefined, undefined, false, ""],
    ["the dock reason applies", undefined, "Asleep", true, "Asleep"],
    ["an own reason wins", { back: "Agent driving" }, "Asleep", true, "Agent driving"],
    ["another control's reason does not apply", { home: "No" }, undefined, true, undefined],
  ])("%s", (_, reasons, all, handled, expected) => {
    expect(disabledReason("back", reasons, all, handled)).toBe(expected)
  })
})

describe("labelFor", () => {
  test.each([
    [undefined, "Back"],
    [{ back: "" }, "Back"],
    [{ back: "   " }, "Back"],
    [{ back: "رجوع" }, "رجوع"],
    [{ home: "Start" }, "Back"],
  ])("%j", (labels, expected) => {
    expect(labelFor("back", labels)).toBe(expected)
  })
})
