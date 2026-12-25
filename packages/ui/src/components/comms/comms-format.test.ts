import { describe, expect, test } from "bun:test"
import {
  formatDuration,
  groupContacts,
  initialKey,
  initialsOf,
  isAddress,
  nextIndex,
  plainBody,
  previewText,
  sanitizeDial,
  tintFor,
  avatarTints,
} from "./comms-format"

describe("plainBody", () => {
  test.each([
    ["a\r\nb\rc\nd", "a\nb\nc\nd"],
    ["tab\tkept", "tab\tkept"],
    ["‮evil⁦x​﻿", "evilx"],
    ["nul\u0000bell\u0007", "nulbell"],
    ["<b>bold</b>", "<b>bold</b>"],
    ["", ""],
  ])("%j becomes %j", (input, expected) => {
    expect(plainBody(input)).toEqual({ text: expected, truncated: false })
  })

  test("caps the length", () => {
    expect(plainBody("abcdef", 3)).toEqual({ text: "abc", truncated: true })
    expect(plainBody("x".repeat(10), Number.NaN).truncated).toBe(false)
    expect(plainBody("x".repeat(200_000)).text.length).toBe(100_000)
  })
})

describe("previewText", () => {
  test.each([
    ["  hello \n\n world  ", "hello world"],
    ["a  b", "a b"],
    ["‮gnp.exe", "gnp.exe"],
    ["", ""],
    ["   ", ""],
  ])("%j becomes %j", (input, expected) => {
    expect(previewText(input)).toBe(expected)
  })

  test("adds an ellipsis when cut", () => {
    expect(previewText("one two three", 7)).toBe("one two…")
    expect(previewText("abc", 3)).toBe("abc")
  })
})

describe("formatDuration", () => {
  test.each([
    [0, "0:00"],
    [-5, "0:00"],
    [Number.NaN, "0:00"],
    [Number.POSITIVE_INFINITY, "0:00"],
    [7.9, "0:07"],
    [72, "1:12"],
    [3600, "1:00:00"],
    [4000, "1:06:40"],
    [10 ** 12, "99:59:59"],
  ])("%p seconds is %p", (input, expected) => {
    expect(formatDuration(input)).toBe(expected)
  })
})

describe("initialsOf", () => {
  test.each([
    ["Mira Okafor", "MO"],
    ["Dr. Lena Hart", "LH"],
    ["Sam R.", "SR"],
    ["cher", "C"],
    ["  yuki   tanaka  ", "YT"],
    ["+1 555 0188", ""],
    ["", ""],
    ["Ahmed 2", "A"],
    ["ليلى حداد", "لح"],
    ["‮evil name", "EN"],
    ["<img src=x>", ""],
    ["Émile Zola", "ÉZ"],
  ])("%j gives %j", (input, expected) => {
    expect(initialsOf(input)).toBe(expected)
  })
})

describe("tintFor", () => {
  test("is stable and in range", () => {
    expect(tintFor("Mira Okafor")).toBe(tintFor("Mira Okafor"))
    for (const seed of ["", "a", "b", "x".repeat(10_000), "\u0000"]) {
      expect(avatarTints).toContain(tintFor(seed))
    }
  })

  test("spreads over several tints", () => {
    const seen = new Set(Array.from({ length: 50 }, (_, i) => tintFor(`contact-${i}`)))
    expect(seen.size).toBeGreaterThan(2)
  })
})

describe("groupContacts", () => {
  const contacts = [
    { id: "3", name: "bob" },
    { id: "1", name: "Alice", favorite: true },
    { id: "5", name: "+1 555" },
    { id: "2", name: "Ánna" },
    { id: "4", name: "Bea" },
    { id: "6", name: "anna" },
  ]

  test("favourites first, letters sorted, symbols last", () => {
    const groups = groupContacts(contacts)
    expect(groups.map((g) => g.key)).toEqual(["favorites", "A", "B", "#"])
    expect(groups[1]?.items.map((c) => c.id)).toEqual(["2", "6"])
    expect(groups[2]?.items.map((c) => c.name)).toEqual(["Bea", "bob"])
  })

  test("is deterministic regardless of input order", () => {
    const a = groupContacts(contacts)
    const b = groupContacts(contacts.toReversed())
    expect(b).toEqual(a)
    const favs = [
      { id: "f2", name: "Zed", favorite: true },
      { id: "f1", name: "Amy", favorite: true },
    ]
    expect(groupContacts(favs)[0]?.items.map((c) => c.id)).toEqual(["f1", "f2"])
    expect(groupContacts(favs.toReversed())[0]?.items.map((c) => c.id)).toEqual(["f1", "f2"])
  })

  test("empty input gives no groups", () => {
    expect(groupContacts([])).toEqual([])
  })

  test("initialKey", () => {
    expect(initialKey("émile")).toBe("E")
    expect(initialKey("ليلى")).toBe("ل")
    expect(initialKey("")).toBe("#")
    expect(initialKey("123")).toBe("#")
  })
})

describe("addresses", () => {
  test.each([
    ["a@example.com", true],
    ["first.last+tag@sub.example.org", true],
    ["@example.com", false],
    ["a@", false],
    ["a@b", false],
    ["a@@example.com", false],
    ["a b@example.com", false],
    ["a@example..com", false],
    ["a@example.com.", false],
    ["<a@example.com>", false],
    ["a‮@example.com", false],
    [`${"x".repeat(250)}@example.com`, false],
  ])("%j valid=%p", (input, expected) => {
    expect(isAddress(input)).toBe(expected)
  })
})

describe("sanitizeDial", () => {
  test.each([
    ["+1 (555) 0142", "+15550142"],
    ["*#06#", "*#06#"],
    ["abc<script>", ""],
    ["1".repeat(100), "1".repeat(32)],
    ["", ""],
  ])("%j becomes %j", (input, expected) => {
    expect(sanitizeDial(input)).toBe(expected)
  })
})

describe("nextIndex", () => {
  test.each([
    ["ArrowDown", 0, 3, 1],
    ["ArrowDown", 2, 3, 2],
    ["ArrowUp", 0, 3, 0],
    ["Home", 2, 3, 0],
    ["End", 0, 3, 2],
    ["Enter", 0, 3, null],
    ["ArrowDown", -1, 3, null],
    ["ArrowDown", 0, 0, null],
  ] as const)("%s from %p of %p", (key, index, count, expected) => {
    expect(nextIndex(key, index, count)).toBe(expected)
  })
})
