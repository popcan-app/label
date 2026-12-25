import { describe, expect, test } from "bun:test"
import { isPhraseLength, phraseItems, phraseWordCount, publicIdGroups, stepStates, type StepState } from "./auth"

const words12 = [
  "ample",
  "birch",
  "cobalt",
  "dune",
  "ember",
  "fable",
  "gravel",
  "harbor",
  "inlet",
  "juniper",
  "kestrel",
  "lumen",
]

describe("phraseItems", () => {
  test("numbers words from one in order", () => {
    const items = phraseItems(words12)
    expect(items.map((item) => item.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    expect(items[0]).toEqual({ number: 1, word: "ample" })
    expect(items[11]).toEqual({ number: 12, word: "lumen" })
  })

  test("numbers up to 24 words and caps longer lists", () => {
    const words24 = [...words12, ...words12]
    expect(phraseItems(words24).at(-1)?.number).toBe(24)
    expect(phraseItems([...words24, "extra"]).length).toBe(24)
  })

  test("trims whitespace and keeps hostile text as text", () => {
    expect(phraseItems([" ample ", "<b>x</b>"])).toEqual([
      { number: 1, word: "ample" },
      { number: 2, word: "<b>x</b>" },
    ])
    expect(phraseItems([])).toEqual([])
  })

  test.each([
    [12, true],
    [24, false],
    [0, false],
    [11, false],
    [13, false],
    [Number.NaN, false],
  ])("isPhraseLength(%p) is %p", (count, expected) => {
    expect(isPhraseLength(count)).toBe(expected)
  })

  test.each([
    [24, 24, true],
    [12, 24, false],
    [0, 0, false],
    [-1, -1, false],
    [1.5, 1.5, false],
    [Number.NaN, Number.NaN, false],
  ])("isPhraseLength(%p, %p) is %p", (count, expected, valid) => {
    expect(isPhraseLength(count, expected)).toBe(valid)
  })

  test("the default count is twelve", () => {
    expect(phraseWordCount).toBe(12)
  })
})

describe("stepStates", () => {
  const cases: [number, number, StepState[]][] = [
    [3, 0, ["current", "upcoming", "upcoming"]],
    [3, 1, ["complete", "current", "upcoming"]],
    [3, 3, ["complete", "complete", "complete"]],
    [3, 9, ["complete", "complete", "complete"]],
    [3, -1, ["upcoming", "upcoming", "upcoming"]],
    [2, 1.7, ["complete", "current"]],
    [2, Number.NaN, ["current", "upcoming"]],
    [0, 0, []],
    [-2, 0, []],
    [Number.POSITIVE_INFINITY, 0, []],
  ]
  test.each(cases)("count %p current %p", (count, current, expected) => {
    expect(stepStates(count, current)).toEqual(expected)
  })
})

describe("publicIdGroups", () => {
  test.each([
    ["ab12cd34", 4, ["ab12", "cd34"]],
    ["ab12-cd34-ef", 4, ["ab12", "cd34", "ef"]],
    ["", 4, []],
    ["---", 4, []],
    ["abcdef", 0, ["abcd", "ef"]],
    ["abcdef", Number.NaN, ["abcd", "ef"]],
    ["abcdef", 3, ["abc", "def"]],
    ["<img src=x>", 4, ["imgs", "rcx"]],
    ["\u202Eab\u0000cd", 4, ["abcd"]],
  ])("%j by %p", (id, size, expected) => {
    expect(publicIdGroups(id, size)).toEqual(expected)
  })

  test("caps the length", () => {
    expect(publicIdGroups("a".repeat(1000)).join("").length).toBe(64)
  })
})
