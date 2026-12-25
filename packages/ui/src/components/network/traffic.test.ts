import { describe, expect, test } from "bun:test"
import { formatBytes } from "../data-display/files"
import { sanitizeFlowText } from "./traffic"

describe("formatting", () => {
  test.each([
    [0, "0 B"],
    [1023, "1023 B"],
    [1536, "1.5 KB"],
    [10 * 1024 * 1024, "10 MB"],
    [-1, "—"],
    [Number.NaN, "—"],
  ])("size %p → %p", (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected)
  })
})

describe("body preview", () => {
  test("bidi and control characters are replaced, newlines kept", () => {
    expect(sanitizeFlowText("evil‮txt.exe")).toBe("evil�txt.exe")
    expect(sanitizeFlowText("a⁦b⁩c‏d")).toBe("a�b�c�d")
    expect(sanitizeFlowText("line\nnext\ttab\u001B[31m")).toBe("line\nnext\ttab�[31m")
    expect(sanitizeFlowText("<img src=x>")).toBe("<img src=x>")
    const plain = "nothing to change"
    expect(sanitizeFlowText(plain)).toBe(plain)
  })
})
