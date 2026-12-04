import { describe, expect, test } from "bun:test"
import { isSensitiveHeader, sortHeaders } from "./headers"

describe("sortHeaders", () => {
  test("sorts by name ignoring case and keeps the order of repeats", () => {
    const sorted = sortHeaders([
      { name: "set-cookie", value: "b=2" },
      { name: "Content-Type", value: "text/html" },
      { name: "Set-Cookie", value: "a=1" },
      { name: "accept", value: "*/*" },
      { name: "set-cookie", value: "c=3" },
    ])
    expect(sorted.map((header) => `${header.name}=${header.value}`)).toEqual([
      "accept=*/*",
      "Content-Type=text/html",
      "set-cookie=b=2",
      "Set-Cookie=a=1",
      "set-cookie=c=3",
    ])
  })

  test("does not change its input and handles empty lists", () => {
    const input = [
      { name: "b", value: "" },
      { name: "a", value: "" },
    ]
    sortHeaders(input)
    expect(input[0]?.name).toBe("b")
    expect(sortHeaders([])).toEqual([])
  })

  test("is independent of the machine locale", () => {
    const sorted = sortHeaders([
      { name: "z", value: "" },
      { name: "ä", value: "" },
      { name: "a", value: "" },
    ])
    expect(sorted.map((header) => header.name)).toEqual(["a", "z", "ä"])
  })
})

describe("isSensitiveHeader", () => {
  test.each([
    ["Authorization", true],
    [" cookie ", true],
    ["SET-COOKIE", true],
    ["x-api-key", true],
    ["content-type", false],
    ["", false],
    ["authorization2", false],
  ])("%p", (name, expected) => {
    expect(isSensitiveHeader(name)).toBe(expected)
  })

  test("takes a custom list", () => {
    expect(isSensitiveHeader("X-Token", ["x-token"])).toBe(true)
    expect(isSensitiveHeader("Cookie", [])).toBe(false)
  })
})
