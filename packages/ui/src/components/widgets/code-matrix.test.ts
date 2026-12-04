import { describe, expect, test } from "bun:test"
import { barcodePath, matrixPath, maxBars, maxMatrixSize } from "./code-matrix"

const grid = (size: number, on: (x: number, y: number) => boolean) =>
  Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_cell, x) => on(x, y)))

describe("matrixPath", () => {
  test("empty matrix", () => {
    expect(matrixPath([])).toEqual({ size: 0, d: "", dark: 0 })
  })

  test("joins horizontal runs", () => {
    const shape = matrixPath([
      [true, true, false],
      [false, true, true],
      [false, false, false],
    ])
    expect(shape).toEqual({ size: 3, d: "M0 0h2v1h-2zM1 1h2v1h-2z", dark: 4 })
  })

  test.each([21, 25, 57, 177])("a %p module matrix keeps its size", (size) => {
    const shape = matrixPath(grid(size, (x, y) => (x + y) % 2 === 0))
    expect(shape.size).toBe(size)
    expect(shape.dark).toBe(Math.ceil((size * size) / 2))
  })

  test("oversized and ragged matrices are capped", () => {
    expect(matrixPath(grid(400, () => true)).size).toBe(maxMatrixSize)
    expect(matrixPath(grid(400, () => true)).dark).toBe(maxMatrixSize * maxMatrixSize)
    expect(matrixPath([[true], [true, true, true, true]]).size).toBe(4)
  })

  test("non-boolean cells count as light", () => {
    const hostile = [[1, "x", null, true]] as unknown as boolean[][]
    expect(matrixPath(hostile).dark).toBe(1)
  })
})

describe("barcodePath", () => {
  test("alternates bars and spaces", () => {
    expect(barcodePath([1, 2, 3, 1])).toEqual({ width: 7, d: "M0 0h1v1h-1zM3 0h3v1h-3z", bars: 2 })
  })

  test("empty widths", () => {
    expect(barcodePath([])).toEqual({ width: 0, d: "", bars: 0 })
  })

  test("NaN, negative and huge widths are clamped", () => {
    const shape = barcodePath([Number.NaN, 1, -3, 1, 1e9])
    expect(shape.width).toBe(10)
    expect(shape.bars).toBe(1)
    expect(shape.d).not.toContain("NaN")
  })

  test("too many bars are capped", () => {
    expect(barcodePath(Array.from({ length: 10_000 }, () => 1)).width).toBe(maxBars)
  })
})
