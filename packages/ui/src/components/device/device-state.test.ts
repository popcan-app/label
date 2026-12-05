import { describe, expect, test } from "bun:test"
import {
  agentName,
  badgeText,
  deviceStateDot,
  deviceStateLabels,
  fitWidth,
  frameRatio,
  isTransition,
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

describe("fitWidth", () => {
  test.each([
    [0.5, "min(100cqw, calc(100cqh * 0.5000))"],
    [4 / 3, "min(100cqw, calc(100cqh * 1.3333))"],
    [99, "min(100cqw, calc(100cqh * 5.0000))"],
    [Number.NaN, "min(100cqw, calc(100cqh * 0.4615))"],
    [-3, "min(100cqw, calc(100cqh * 0.4615))"],
  ])("%p", (ratio, expected) => {
    expect(fitWidth(ratio)).toBe(expected)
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
