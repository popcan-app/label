import { describe, expect, test } from "bun:test"
import {
  breakdownSlices,
  defaultAmountLimits,
  formatMinor,
  formatShortDate,
  parseAmount,
  percentShares,
  ringGeometry,
} from "./engagement-format"

const sum = (values: number[]) => Math.round(values.reduce((total, value) => total + value, 0) * 1000) / 1000

describe("parseAmount", () => {
  const cases: [string, ReturnType<typeof parseAmount>][] = [
    ["5", { ok: true, amount: 500 }],
    [" 12.5 ", { ok: true, amount: 1250 }],
    ["12,50", { ok: true, amount: 1250 }],
    ["0012", { ok: true, amount: 1200 }],
    [".5", { ok: false, error: "too-small" }],
    ["1.", { ok: true, amount: 100 }],
    ["1000", { ok: true, amount: 100_000 }],
    ["1000.01", { ok: false, error: "too-large" }],
    ["0.99", { ok: false, error: "too-small" }],
    ["", { ok: false, error: "empty" }],
    ["   ", { ok: false, error: "empty" }],
    [".", { ok: false, error: "invalid" }],
    ["1.2.3", { ok: false, error: "invalid" }],
    ["1,000", { ok: false, error: "invalid" }],
    ["1.234", { ok: false, error: "invalid" }],
    ["-5", { ok: false, error: "invalid" }],
    ["+5", { ok: false, error: "invalid" }],
    ["1e3", { ok: false, error: "invalid" }],
    ["NaN", { ok: false, error: "invalid" }],
    ["Infinity", { ok: false, error: "invalid" }],
    ["0x10", { ok: false, error: "invalid" }],
    ["€5", { ok: false, error: "invalid" }],
    ["٥", { ok: false, error: "invalid" }],
    ["5‮", { ok: false, error: "invalid" }],
    ["5\u0000", { ok: false, error: "invalid" }],
    ["<img src=x>", { ok: false, error: "invalid" }],
    ["9".repeat(13), { ok: false, error: "too-large" }],
    ["9".repeat(17), { ok: false, error: "invalid" }],
    ["9".repeat(10_000), { ok: false, error: "invalid" }],
  ]
  test.each(cases)("%p", (input, expected) => {
    expect(parseAmount(input)).toEqual(expected)
  })

  test("respects limits and zero decimals", () => {
    const whole = { min: 1, max: 50, decimals: 0 }
    expect(parseAmount("7", whole)).toEqual({ ok: true, amount: 7 })
    expect(parseAmount("7.5", whole)).toEqual({ ok: false, error: "invalid" })
    expect(parseAmount("51", whole)).toEqual({ ok: false, error: "too-large" })
    expect(parseAmount("0", whole)).toEqual({ ok: false, error: "too-small" })
  })

  test("stays a safe integer with four decimals and a huge max", () => {
    const wide = { min: 0, max: Number.MAX_SAFE_INTEGER, decimals: 4 }
    expect(parseAmount("99999999999", wide)).toEqual({ ok: true, amount: 999_999_999_990_000 })
    expect(parseAmount("999999999999", wide)).toEqual({ ok: false, error: "too-large" })
  })

  test("garbage limits fall back to safe bounds", () => {
    const broken = { min: Number.NaN, max: Number.NaN, decimals: Number.NaN }
    expect(parseAmount("12", broken)).toEqual({ ok: true, amount: 12 })
    expect(parseAmount("1.5", broken)).toEqual({ ok: false, error: "invalid" })
  })

  test("never returns a non-integer amount", () => {
    for (const input of ["0.07", "1.10", "999.99", "3,33"]) {
      const result = parseAmount(input, { ...defaultAmountLimits, min: 0 })
      expect(result.ok && Number.isSafeInteger(result.amount)).toBe(true)
    }
  })
})

describe("formatMinor", () => {
  const cases: [number, Parameters<typeof formatMinor>[1], string][] = [
    [500, undefined, "€5"],
    [1250, undefined, "€12.50"],
    [123_456_789, undefined, "€1,234,567.89"],
    [-705, undefined, "-€7.05"],
    [0, undefined, "€0"],
    [-0.2, undefined, "€0"],
    [Number.NaN, undefined, "—"],
    [Number.POSITIVE_INFINITY, undefined, "—"],
    [1250, { symbol: "$", trimWholeZeros: false }, "$12.50"],
    [1200, { trimWholeZeros: false }, "€12.00"],
    [123_456, { symbol: "€", symbolPosition: "end", groupSeparator: " ", decimalSeparator: "," }, "1 234,56 €"],
    [42, { symbol: "", decimals: 0 }, "42"],
  ]
  test.each(cases)("%p %p", (minor, format, expected) => {
    expect(formatMinor(minor, format)).toBe(expected)
  })
})

describe("percentShares", () => {
  test("sums to exactly 100 for awkward splits", () => {
    expect(percentShares([1, 1, 1])).toEqual([34, 33, 33])
    expect(sum(percentShares([1, 1, 1], 1))).toBe(100)
    expect(percentShares([1, 1, 1], 1)).toEqual([33.4, 33.3, 33.3])
    expect(percentShares([9.84, 4.12, 0.86])).toEqual([66, 28, 6])
    expect(sum(percentShares([0.62, 0.21, 0.03, 0], 1))).toBe(100)
  })

  test("is deterministic and breaks ties by order", () => {
    const values = [3, 3, 3, 3, 3, 3, 3]
    expect(percentShares(values)).toEqual(percentShares(values))
    expect(percentShares(values)).toEqual([15, 15, 14, 14, 14, 14, 14])
  })

  test("treats garbage as zero and never gives zero values a share", () => {
    expect(percentShares([Number.NaN, -5, 0, 10, Number.POSITIVE_INFINITY])).toEqual([0, 0, 0, 100, 0])
    expect(percentShares([0, 0])).toEqual([0, 0])
    expect(percentShares([])).toEqual([])
    expect(percentShares([1e-9, 1])).toEqual([0, 100])
  })

  test("handles values whose sum overflows", () => {
    const shares = percentShares([Number.MAX_VALUE, Number.MAX_VALUE])
    expect(shares).toEqual([50, 50])
  })

  test("sums to 100 over many random-looking inputs", () => {
    let seed = 7
    for (let run = 0; run < 200; run += 1) {
      const values = Array.from({ length: 1 + (run % 9) }, () => {
        seed = (seed * 9301 + 49_297) % 233_280
        return seed / 2333
      })
      expect(sum(percentShares(values))).toBe(100)
      expect(sum(percentShares(values, 1))).toBe(100)
    }
  })
})

describe("breakdownSlices", () => {
  const items = Array.from({ length: 8 }, (_, index) => ({
    id: `m${index}`,
    label: `Model ${index}`,
    value: 8 - index,
  }))

  test("folds the tail into one other slice under the cap", () => {
    const slices = breakdownSlices(items, 4, "Other")
    expect(slices.map((slice) => slice.id)).toEqual(["m0", "m1", "m2", "other"])
    expect(slices.at(-1)).toMatchObject({ other: true, label: "Other", value: 15 })
    expect(sum(slices.map((slice) => slice.share))).toBe(100)
  })

  test("keeps everything under the cap and cleans values", () => {
    const slices = breakdownSlices([{ id: "a", label: "A", value: Number.NaN }], 6, "Other")
    expect(slices).toEqual([{ id: "a", label: "A", value: 0, other: false, share: 0 }])
    expect(breakdownSlices(items, Number.NaN, "Other")).toHaveLength(1)
  })
})

describe("ringGeometry", () => {
  test("clamps the ratio", () => {
    const full = ringGeometry(72, 6, 2)
    expect(full.radius).toBe(33)
    expect(full.offset).toBe(0)
    expect(ringGeometry(72, 6, -1).offset).toBeCloseTo(full.circumference)
    expect(ringGeometry(72, 6, Number.NaN).offset).toBeCloseTo(full.circumference)
    expect(ringGeometry(4, 10, 0.5).radius).toBe(0)
  })
})

describe("formatShortDate", () => {
  test("is fixed to the given locale and zone", () => {
    expect(formatShortDate(Date.UTC(2026, 10, 18, 23, 30))).toBe("Nov 18, 2026")
    expect(formatShortDate(Date.UTC(2026, 10, 18, 23, 30), "en-US", "Asia/Tokyo")).toBe("Nov 19, 2026")
    expect(formatShortDate(Number.NaN)).toBe("")
    expect(formatShortDate(1e20)).toBe("")
    expect(formatShortDate(0, "en-US", "Not/AZone")).toBe("Jan 1, 1970")
  })
})
