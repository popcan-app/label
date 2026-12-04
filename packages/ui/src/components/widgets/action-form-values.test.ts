import { describe, expect, test } from "bun:test"
import {
  actionOutput,
  boundedFields,
  initialActionValues,
  maxActionFields,
  maxSelectOptions,
  parseActionNumber,
  type ActionField,
} from "./action-form-values"

const fields: ActionField[] = [
  { kind: "text", name: "note", label: "Note" },
  { kind: "number", name: "amount", label: "Amount" },
  {
    kind: "select",
    name: "speed",
    label: "Speed",
    options: [
      { value: "slow", label: "Slow" },
      { value: "fast", label: "Fast" },
    ],
  },
  { kind: "switch", name: "notify", label: "Notify" },
]

describe("boundedFields", () => {
  test("drops duplicates, blank and reserved names", () => {
    const out = boundedFields([
      { kind: "text", name: "a", label: "A" },
      { kind: "text", name: "a", label: "Again" },
      { kind: "text", name: "", label: "Blank" },
      { kind: "text", name: "__proto__", label: "Proto" },
      { kind: "text", name: "x".repeat(65), label: "Long" },
    ])
    expect(out.map((field) => field.label)).toEqual(["A"])
  })

  test("caps fields and options", () => {
    const many = Array.from({ length: 100 }, (_, i): ActionField => ({ kind: "switch", name: `f${i}`, label: "F" }))
    expect(boundedFields(many)).toHaveLength(maxActionFields)
    const options = Array.from({ length: 20 }, (_, i) => ({ value: `v${i}`, label: "V" }))
    const [select] = boundedFields([{ kind: "select", name: "s", label: "S", options }])
    expect(select?.kind === "select" && select.options.length).toBe(maxSelectOptions)
  })
})

describe("initialActionValues", () => {
  test("fills each kind with its empty value", () => {
    expect(initialActionValues(fields)).toEqual({ note: "", amount: "", speed: "slow", notify: false })
  })

  test("keeps defaults that fit and replaces those that do not", () => {
    expect(initialActionValues(fields, { note: "hi", speed: "warp", notify: "yes", amount: true })).toEqual({
      note: "hi",
      amount: "",
      speed: "slow",
      notify: false,
    })
  })

  test("ignores inherited keys", () => {
    const defaults = Object.create({ note: "inherited" }) as Record<string, string>
    expect(initialActionValues(fields, defaults).note).toBe("")
  })
})

describe("parseActionNumber", () => {
  test.each([
    ["42", 42],
    [" -1.5 ", -1.5],
    ["", null],
    ["abc", null],
    ["1e999", null],
    ["NaN", null],
    ["1".repeat(40), null],
  ])("%p -> %p", (input, expected) => {
    expect(parseActionNumber(input)).toBe(expected)
  })
})

describe("actionOutput", () => {
  test("parses numbers and keeps the rest", () => {
    expect(actionOutput(fields, { note: "<b>x</b>", amount: "12", speed: "fast", notify: true })).toEqual({
      note: "<b>x</b>",
      amount: 12,
      speed: "fast",
      notify: true,
    })
  })

  test("empty number is null", () => {
    expect(actionOutput(fields, {}).amount).toBeNull()
  })
})
