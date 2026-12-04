import { describe, expect, test } from "bun:test"
import { clampDecimals, collapseMotion, formatTick, groupDigits, presenceMotion } from "./presets"

describe("formatTick", () => {
  test.each([
    [0, {}, "0"],
    [42, {}, "42"],
    [1234567, { group: "," }, "1,234,567"],
    [123, { group: "," }, "123"],
    [1234, { group: " " }, "1 234"],
    [-1234.5, { decimals: 1, group: "," }, "-1,234.5"],
    [-0, {}, "0"],
    [-0.001, { decimals: 1 }, "0.0"],
    [0.5, { decimals: 2 }, "0.50"],
    [1.23456789, { decimals: 99 }, "1.234568"],
    [2.5, { decimals: -3 }, "3"],
    [Number.NaN, {}, "—"],
    [Number.POSITIVE_INFINITY, {}, "—"],
    [1e21, { group: "," }, "1e+21"],
    [1000, { group: "<img src=x>" }, "1<img000"],
  ])("%p %p", (value, format, expected) => {
    expect(formatTick(value, format)).toBe(expected)
  })
})

describe("groupDigits", () => {
  test.each([
    ["", ",", ""],
    ["1", ",", "1"],
    ["1000", "", "1000"],
    ["100000", ",", "100,000"],
    ["1000000000", ".", "1.000.000.000"],
  ])("%p", (digits, separator, expected) => {
    expect(groupDigits(digits, separator)).toBe(expected)
  })
})

describe("clampDecimals", () => {
  test.each([
    [undefined, 0],
    [Number.NaN, 0],
    [-1, 0],
    [2.9, 2],
    [100, 6],
  ])("%p", (input, expected) => {
    expect(clampDecimals(input)).toBe(expected)
  })
})

describe("presenceMotion", () => {
  test("reduced motion only fades", () => {
    for (const preset of ["fade", "pop", "slide"] as const) {
      const motion = presenceMotion(preset, true)
      expect(Object.keys(motion.initial)).toEqual(["opacity"])
      expect(Object.keys(motion.exit).toSorted()).toEqual(["opacity", "transition"])
    }
  })

  test("exits are faster than enters", () => {
    const motion = presenceMotion("pop", false)
    expect(motion.initial).toEqual({ opacity: 0, scale: 0.96 })
    expect(motion.exit.transition).toMatchObject({ duration: 0.14 })
    expect(motion.animate.transition).toMatchObject({ type: "spring", opacity: { duration: 0.18 } })
  })

  test("slide moves on the y axis", () => {
    expect(presenceMotion("slide", false).initial).toEqual({ opacity: 0, y: 8 })
  })
})

describe("collapseMotion", () => {
  test("opens to auto height with a spring and closes on a short tween", () => {
    expect(collapseMotion(true, false).animate).toEqual({ height: "auto", opacity: 1 })
    expect(collapseMotion(true, false).transition).toMatchObject({ type: "spring" })
    expect(collapseMotion(false, false).animate).toEqual({ height: 0, opacity: 0 })
    expect(collapseMotion(false, false).transition).toMatchObject({ duration: 0.14 })
  })

  test("reduced motion is instant", () => {
    expect(collapseMotion(true, true).transition).toEqual({ duration: 0 })
    expect(collapseMotion(false, true).transition).toEqual({ duration: 0 })
  })
})
