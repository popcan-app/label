import { describe, expect, test } from "bun:test"
import {
  checkHostname,
  checkHostPattern,
  checkIpAddress,
  checkNewRule,
  matchesHostPattern,
  type RuleCheck,
} from "./rules"

const code = (check: RuleCheck) => (check.ok ? check.value : `!${check.code}`)

describe("checkHostname", () => {
  test.each([
    ["example.com", "example.com"],
    ["  Example.COM.  ", "example.com"],
    ["a-b.sub.example.test", "a-b.sub.example.test"],
    ["xn--bcher-kva.example", "xn--bcher-kva.example"],
    ["", "!empty"],
    ["   ", "!empty"],
    ["https://example.com", "!scheme"],
    ["example.com/path", "!path"],
    ["example.com?q=1", "!path"],
    ["example.com#x", "!path"],
    ["example.com:8080", "!port"],
    ["localhost", "!label"],
    ["192.0.2.1", "!label"],
    ["-bad.example", "!label"],
    ["bad-.example", "!label"],
    ["a..example", "!label"],
    [".example.com", "!label"],
    ["exa mple.com", "!characters"],
    ["exa_mple.com", "!characters"],
    ["*.example.com", "!wildcard"],
    ["bücher.example", "!characters"],
    ["<img src=x>.example", "!characters"],
    ["evil‮txt.example", "!characters"],
    ["nul\u0000.example", "!characters"],
    [`${"a".repeat(64)}.example`, "!label"],
    [`${"a".repeat(63)}.example`, `${"a".repeat(63)}.example`],
    [`${"abcdefghi.".repeat(26)}com`, "!tooLong"],
    ["x".repeat(10_000), "!tooLong"],
  ])("%p → %p", (input, expected) => {
    expect(code(checkHostname(input))).toBe(expected)
  })
})

describe("checkHostPattern", () => {
  test.each([
    ["*.example.com", "*.example.com"],
    ["*.EXAMPLE.com.", "*.example.com"],
    ["example.com", "example.com"],
    ["*", "!label"],
    ["*.", "!label"],
    ["*.com", "!label"],
    ["**.example.com", "!wildcard"],
    ["a.*.example.com", "!wildcard"],
    ["*example.com", "!wildcard"],
    ["ex*ample.com", "!wildcard"],
    ["example.*", "!wildcard"],
    ["*.*.example.com", "!wildcard"],
    ["(a+)+.example", "!characters"],
    ["*.example.com/x", "!path"],
  ])("%p → %p", (input, expected) => {
    expect(code(checkHostPattern(input))).toBe(expected)
  })
})

describe("matchesHostPattern", () => {
  test.each([
    ["example.com", "example.com", true],
    ["EXAMPLE.com.", "example.com", true],
    ["sub.example.com", "example.com", false],
    ["sub.example.com", "*.example.com", true],
    ["a.b.example.com", "*.example.com", true],
    ["example.com", "*.example.com", false],
    ["badexample.com", "*.example.com", false],
    ["example.com.evil.test", "*.example.com", false],
    ["", "*.example.com", false],
  ])("%p against %p", (host, pattern, expected) => {
    expect(matchesHostPattern(host, pattern)).toBe(expected)
  })
})

describe("checkIpAddress", () => {
  test.each([
    ["192.0.2.1", "192.0.2.1"],
    [" 0.0.0.0 ", "0.0.0.0"],
    ["255.255.255.255", "255.255.255.255"],
    ["::", "::"],
    ["::1", "::1"],
    ["2001:DB8::1", "2001:db8::1"],
    ["2001:db8:0:0:0:0:0:1", "2001:db8:0:0:0:0:0:1"],
    ["::ffff:192.0.2.1", "::ffff:192.0.2.1"],
    ["", "!empty"],
    ["256.0.0.1", "!address"],
    ["01.2.3.4", "!address"],
    ["1.2.3", "!address"],
    ["1.2.3.4.5", "!address"],
    ["1.2.3.-4", "!address"],
    ["1.2.3.4 ", "1.2.3.4"],
    ["2001:db8:::1", "!address"],
    ["2001::db8::1", "!address"],
    [":1", "!address"],
    ["1:2:3:4:5:6:7:8:9", "!address"],
    ["1:2:3:4:5:6:7", "!address"],
    ["1:2:3:4:5:6:7::8", "!address"],
    ["12345::1", "!address"],
    ["g::1", "!address"],
    ["::192.0.2.999", "!address"],
    ["example.com", "!address"],
    ["<script>", "!address"],
    ["1".repeat(100_000), "!tooLong"],
  ])("%p → %p", (input, expected) => {
    expect(code(checkIpAddress(input))).toBe(expected)
  })
})

describe("checkNewRule", () => {
  test("passes failures through and rejects duplicates and full lists", () => {
    expect(code(checkNewRule(checkHostPattern(""), ["example.com"]))).toBe("!empty")
    expect(code(checkNewRule(checkHostPattern("Example.com"), ["example.com"]))).toBe("!duplicate")
    expect(code(checkNewRule(checkHostPattern("example.org"), ["EXAMPLE.ORG"]))).toBe("!duplicate")
    expect(code(checkNewRule(checkHostPattern("example.net"), ["a.example", "b.example"], 2))).toBe("!limit")
    expect(code(checkNewRule(checkHostPattern("*.example.net"), ["example.net"], 5))).toBe("*.example.net")
  })
})
