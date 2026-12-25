import { describe, expect, test } from "bun:test"
import { checkRouteHost } from "./route-host"

describe("checkRouteHost", () => {
  test.each([
    ["video.streambox.example", "video.streambox.example"],
    ["  Video.Example.COM ", "video.example.com"],
    ["192.0.2.1", "192.0.2.1"],
    ["2001:db8::1", "2001:db8::1"],
    ["localhost", "localhost"],
  ])("%j is %j", (input, host) => {
    expect(checkRouteHost(input)).toEqual({ ok: true, host })
  })

  test.each([
    "",
    "https://example.com",
    "example.com/path",
    "example.com:443",
    "*.example.com",
    "x".repeat(600),
    "nodots",
  ])("%j is rejected", (input) => {
    expect(checkRouteHost(input).ok).toBe(false)
  })
})
