import { describe, expect, test } from "bun:test"
import { checkNewHost, validateHost } from "./host"

describe("validateHost", () => {
  test.each([
    ["example.com", "example.com"],
    ["  API.Example.COM  ", "api.example.com"],
    ["example.com.", "example.com"],
    ["localhost", "localhost"],
    ["xn--bcher-kva.example", "xn--bcher-kva.example"],
    ["a-b.c1.example.test", "a-b.c1.example.test"],
    [`${"a".repeat(63)}.example`, `${"a".repeat(63)}.example`],
  ])("accepts %p", (input, host) => {
    expect(validateHost(input)).toEqual({ ok: true, host })
  })

  test.each([
    ["", "empty"],
    ["   ", "empty"],
    ["https://example.com", "scheme"],
    ["javascript://example.com", "scheme"],
    ["example.com/path", "path"],
    ["example.com?q=1", "path"],
    ["example.com#top", "path"],
    ["example.com\\x", "path"],
    ["example.com:8080", "port"],
    ["user@example.com", "userinfo"],
    ["[::1]", "ip"],
    ["192.0.2.1", "ip"],
    ["123", "ip"],
    ["exa mple.com", "characters"],
    ["exa_mple.com", "characters"],
    ["*.example.com", "characters"],
    ["bücher.example", "characters"],
    ["example.com‮", "characters"],
    ["<img src=x>.example", "characters"],
    ["-example.com", "label"],
    ["example-.com", "label"],
    ["example..com", "label"],
    [".", "label"],
    [`${"a".repeat(64)}.example`, "label"],
    [`${"a.".repeat(130)}example`, "tooLong"],
    ["a".repeat(10_000), "tooLong"],
  ])("rejects %p", (input, code) => {
    expect(validateHost(input)).toEqual({ ok: false, code: code as never })
  })
})

describe("checkNewHost", () => {
  test("rejects duplicates after normalising", () => {
    expect(checkNewHost("Example.com", ["example.com"], 10)).toEqual({ ok: false, code: "duplicate" })
  })

  test("rejects when the list is full", () => {
    expect(checkNewHost("example.org", ["example.com"], 1)).toEqual({ ok: false, code: "limit" })
  })

  test("passes through validation errors and good hosts", () => {
    expect(checkNewHost("http://example.org", [], 10)).toEqual({ ok: false, code: "scheme" })
    expect(checkNewHost("example.org", ["example.com"], 10)).toEqual({ ok: true, host: "example.org" })
  })
})
