import { describe, expect, test } from "bun:test"
import { linkTarget, safeHref } from "./portal-format"

describe("safeHref", () => {
  test.each([
    ["https://popcan.app/news/1", "https://popcan.app/news/1"],
    ["/news/1", "/news/1"],
    [" https://example.com ", "https://example.com"],
  ])("keeps %s", (input, output) => {
    expect(safeHref(input)).toBe(output)
  })

  test.each([
    "javascript:alert(1)",
    "http://example.com",
    "HTTP://example.com",
    "#top",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox",
    "//evil.example",
    "https://",
    "https://exa mple.com",
    "https://example.com/\u0000",
    "/\\evil.example",
    "",
    `https://example.com/${"a".repeat(3000)}`,
    undefined,
  ])("drops %j", (input) => {
    expect(safeHref(input)).toBeUndefined()
  })
})

describe("linkTarget", () => {
  test("opens only absolute links in a new tab", () => {
    expect(linkTarget("https://example.com")).toEqual({ target: "_blank", rel: "noopener noreferrer" })
    expect(linkTarget("/news/1")).toEqual({})
  })
})
