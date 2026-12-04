import { describe, expect, test } from "bun:test"
import {
  areaPath,
  barRects,
  cleanSeries,
  extent,
  fmt,
  linePath,
  linePoints,
  maxChartPoints,
  ringDash,
} from "./chart-path"

const box = { width: 100, height: 40 }

describe("fmt", () => {
  test.each([
    [1, "1"],
    [1.005, "1"],
    [1.236, "1.24"],
    [-0.001, "0"],
    [Number.NaN, "0"],
    [Infinity, "0"],
  ])("%p -> %p", (input, expected) => {
    expect(fmt(input)).toBe(expected)
  })
})

describe("cleanSeries", () => {
  test("drops non-finite values", () => {
    expect(cleanSeries([1, Number.NaN, 2, Infinity, -Infinity, 3])).toEqual([1, 2, 3])
  })

  test("downsamples huge input to the cap keeping both ends", () => {
    const huge = Array.from({ length: 100_000 }, (_, i) => i)
    const out = cleanSeries(huge)
    expect(out).toHaveLength(maxChartPoints)
    expect(out[0]).toBe(0)
    expect(out.at(-1)).toBe(99_999)
  })

  test("odd caps stay sane", () => {
    expect(cleanSeries([1, 2, 3], 1)).toEqual([3])
    expect(cleanSeries([1, 2, 3], Number.NaN)).toEqual([1, 2, 3])
    expect(cleanSeries([1, 2, 3], -5)).toEqual([3])
  })
})

describe("extent", () => {
  test.each([
    [[], [0, 0]],
    [[5], [5, 5]],
    [
      [3, -2, 9],
      [-2, 9],
    ],
  ])("%p", (input, expected) => {
    expect(extent(input)).toEqual(expected as [number, number])
  })
})

describe("linePoints and linePath", () => {
  test("empty input draws nothing", () => {
    expect(linePoints([], box)).toEqual([])
    expect(linePath([])).toBe("")
    expect(areaPath([], 40)).toBe("")
  })

  test("only NaN draws nothing", () => {
    expect(linePath(linePoints([Number.NaN, Number.NaN], box))).toBe("")
  })

  test("a flat series sits in the middle", () => {
    const points = linePoints([4, 4, 4], box)
    expect(points.map((point) => point.y)).toEqual([20, 20, 20])
    expect(linePath(points)).toBe("M0 20L50 20L100 20")
  })

  test("a single value draws a short centred stroke", () => {
    expect(linePath(linePoints([7], box))).toBe("M49 20L51 20")
  })

  test("min maps to the bottom and max to the top inside the inset", () => {
    const points = linePoints([0, 10], { ...box, inset: 4 })
    expect(points).toEqual([
      { x: 0, y: 36 },
      { x: 100, y: 4 },
    ])
    expect(areaPath(points, 40)).toBe("M0 36L100 4L100 40L0 40Z")
  })

  test("extreme magnitudes stay finite", () => {
    const d = linePath(linePoints([-Number.MAX_VALUE, Number.MAX_VALUE, 0], box))
    expect(d).toBe("M0 40L50 0L100 20")
    expect(d).not.toContain("NaN")
    expect(d).not.toContain("Infinity")
  })

  test("broken boxes fall back to defaults", () => {
    const d = linePath(linePoints([1, 2], { width: Number.NaN, height: -1, inset: Infinity }))
    expect(d).not.toContain("NaN")
  })

  test("a huge series yields a bounded path", () => {
    const d = linePath(
      linePoints(
        Array.from({ length: 50_000 }, (_, i) => Math.sin(i)),
        box,
      ),
    )
    expect(d.split("L")).toHaveLength(maxChartPoints)
  })
})

describe("barRects", () => {
  test("empty and NaN-only input give no bars", () => {
    expect(barRects([], box)).toEqual([])
    expect(barRects([Number.NaN], box)).toEqual([])
  })

  test("scales to the largest value with gaps", () => {
    const rects = barRects([5, 10], { ...box, gap: 10 })
    expect(rects).toEqual([
      { x: 0, y: 20, width: 45, height: 20 },
      { x: 55, y: 0, width: 45, height: 40 },
    ])
  })

  test("zero, negative and flat-zero series keep the minimum height", () => {
    const rects = barRects([0, -4, 0], { ...box, minHeight: 3 })
    expect(rects.map((rect) => rect.height)).toEqual([3, 3, 3])
  })

  test("huge gaps never eat the bars", () => {
    const rects = barRects([1, 2, 3], { ...box, gap: 1e9 })
    for (const rect of rects) expect(rect.width).toBeGreaterThan(0)
  })

  test("huge values stay finite", () => {
    const rects = barRects([Number.MAX_VALUE, Number.MAX_VALUE / 2], box)
    expect(rects.map((rect) => rect.height)).toEqual([40, 20])
  })
})

describe("ringDash", () => {
  test.each([
    [0.5, 0.5],
    [-1, 0],
    [2, 1],
    [Number.NaN, 0],
  ])("ratio %p fills %p", (ratio, share) => {
    const { length, filled } = ringDash(ratio, 10)
    expect(filled).toBeCloseTo(length * share)
  })
})
