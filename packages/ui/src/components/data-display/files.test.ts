import { describe, expect, test } from "bun:test"
import { checkFiles, formatBytes, matchesAccept, parseAccept } from "./files"

const file = (name: string, type: string, size = 10) => ({ name, type, size })

describe("parseAccept", () => {
  test.each([
    [undefined, []],
    ["", []],
    [" .PNG , image/*,, application/json ", [".png", "image/*", "application/json"]],
  ])("%p", (input, expected) => {
    expect(parseAccept(input)).toEqual(expected)
  })

  test("caps the number of tokens", () => {
    expect(parseAccept(Array.from({ length: 500 }, (_, i) => `.e${i}`).join(",")).length).toBe(64)
  })
})

describe("matchesAccept", () => {
  test.each([
    [file("a.png", "image/png"), [], true],
    [file("A.PNG", ""), [".png"], true],
    [file(".png", ""), [".png"], false],
    [file("a.png.exe", "application/octet-stream"), [".png"], false],
    [file("a.jpg", "image/jpeg"), ["image/*"], true],
    [file("a.txt", "text/plain"), ["image/*"], false],
    [file("a.json", "application/json"), ["application/json"], true],
    [file("a.json", "application/jsonx"), ["application/json"], false],
    [file("a.bin", ""), ["*/*"], true],
    [file("a.bin", ""), ["*"], true],
  ])("%p with %p", (input, tokens, expected) => {
    expect(matchesAccept(input, tokens)).toBe(expected)
  })
})

describe("checkFiles", () => {
  test("splits files by type, size and count, in order", () => {
    const files = [
      file("a.conf", "", 100),
      file("b.exe", "", 1),
      file("c.conf", "", 5000),
      file("d.conf", "", 1),
      file("e.conf", "", 1),
    ]
    const { accepted, rejected } = checkFiles(files, { accept: ".conf", maxSize: 1000, maxFiles: 2 })
    expect(accepted.map((f) => f.name)).toEqual(["a.conf", "d.conf"])
    expect(rejected.map((r) => `${r.file.name}:${r.reason}`)).toEqual(["b.exe:type", "c.conf:size", "e.conf:count"])
  })

  test("no rules accepts everything", () => {
    expect(checkFiles([file("x", "")]).accepted.length).toBe(1)
  })

  test("hostile sizes are rejected and hostile rules ignored", () => {
    const { accepted, rejected } = checkFiles([file("nan", "", Number.NaN), file("neg", "", -1), file("ok", "", 1)], {
      maxSize: Number.NaN,
      maxFiles: Number.NaN,
    })
    expect(accepted.map((f) => f.name)).toEqual(["ok"])
    expect(rejected.map((r) => r.reason)).toEqual(["size", "size"])
  })

  test("maxFiles of zero rejects every file", () => {
    expect(checkFiles([file("a", "")], { maxFiles: 0 }).rejected[0]?.reason).toBe("count")
  })
})

describe("formatBytes", () => {
  test.each([
    [0, "0 B"],
    [880, "880 B"],
    [1024, "1 KB"],
    [1536, "1.5 KB"],
    [1023, "1023 B"],
    [1024 * 1024 - 1, "1 MB"],
    [1024 ** 3 - 1, "1 GB"],
    [2.4 * 1024 * 1024, "2.4 MB"],
    [18 * 1024 * 1024, "18 MB"],
    [5 * 1024 ** 5, "5120 TB"],
    [-1, "—"],
    [Number.NaN, "—"],
    [Infinity, "—"],
  ])("%p", (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected)
  })
})
