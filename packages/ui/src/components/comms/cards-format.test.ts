import { describe, expect, test } from "bun:test"
import { checkAliasDraft, clampStep, formatCountdown } from "./cards-format"
import { isAddress } from "./comms-format"

describe("formatCountdown", () => {
  test.each([
    [252, "4:12"],
    [9, "0:09"],
    [0.2, "0:01"],
    [0, "0:00"],
    [-5, "0:00"],
    [3725, "1:02:05"],
    [Number.NaN, "0:00"],
    [Number.POSITIVE_INFINITY, "0:00"],
  ])("%d seconds is %s", (seconds, text) => {
    expect(formatCountdown(seconds)).toBe(text)
  })
})

describe("clampStep", () => {
  test.each([
    [2, 4, 2],
    [9, 4, 3],
    [-1, 4, 0],
    [1.7, 4, 1],
    [0, 0, -1],
    [Number.NaN, 3, -1],
  ])("step %d of %d is %d", (step, count, expected) => {
    expect(clampStep(step, count)).toBe(expected)
  })
})

describe("checkAliasDraft", () => {
  const existing = ["alex@example.com", "Hello@example.com"]

  test.each([
    ["", "empty"],
    ["   ", "empty"],
    ["not an address", "invalid"],
    ["<a@example.com>", "invalid"],
    ["hello@example.com", "duplicate"],
  ] as const)("%j is %s", (draft, code) => {
    expect(checkAliasDraft(draft, existing, 10, isAddress)).toEqual({ ok: false, code })
  })

  test("normalises and accepts a new address", () => {
    expect(checkAliasDraft("  Shop@Example.org ", existing, 10, isAddress)).toEqual({
      ok: true,
      value: "shop@example.org",
    })
  })

  test("refuses past the limit", () => {
    expect(checkAliasDraft("new@example.org", existing, 2, isAddress)).toEqual({ ok: false, code: "limit" })
  })
})
