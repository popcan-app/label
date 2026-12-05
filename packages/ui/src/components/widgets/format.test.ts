import { describe, expect, test } from "bun:test"
import { maskNumber, updatedText } from "./format"
import { widgetUpdatedLabels } from "./widget-card"

describe("maskNumber", () => {
  test.each([
    ["GL 4400 1234 5678", 4, "•••• 5678", "5678"],
    ["BC-0042-7731", 4, "•••• 7731", "7731"],
    ["12", 4, "••••", ""],
    ["", 4, "", ""],
    ["   ", 4, "", ""],
    ["abcd1234", 0, "••••", ""],
    ["abcd1234", Number.NaN, "•••• 1234", "1234"],
    ["‮abcd⁦1234\u0000", 4, "•••• 1234", "1234"],
    ["<img src=x>9999", 4, "•••• 9999", "9999"],
  ])("%p keeps %p", (input, visible, text, last) => {
    expect(maskNumber(input, visible)).toEqual({ text, last })
  })

  test("huge input is bounded", () => {
    expect(maskNumber("9".repeat(1_000_000)).text).toBe("•••• 9999")
  })
})

describe("updatedText", () => {
  const now = 1_800_000_000_000
  test.each([
    [now, "Updated just now"],
    [now + 60_000, "Updated just now"],
    [now - 59_000, "Updated just now"],
    [now - 5 * 60_000, "Updated 5 min ago"],
    [now - 3 * 3_600_000, "Updated 3 h ago"],
    [now - 2 * 86_400_000, "Updated 2 d ago"],
    [-Number.MAX_VALUE, "Updated long ago"],
    [Number.NaN, ""],
  ])("%p", (at, expected) => {
    expect(updatedText(at, now, widgetUpdatedLabels)).toBe(expected)
  })

  test("a broken clock gives nothing", () => {
    expect(updatedText(now, Infinity, widgetUpdatedLabels)).toBe("")
  })
})
