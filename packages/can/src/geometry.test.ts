import { describe, expect, test } from "bun:test"

import { ICON_IDS, ICONS } from "./catalog"
import { bottomUv, inPoly, lathe, PRINT_LENGTH, PROFILE, rivetGeometry, TAB, tabGeometries, type Pt } from "./geometry"
import { pathPoints } from "./tab-icon"

const allFinite = (values: ArrayLike<number>) => Array.from(values).every(Number.isFinite)

describe("pathPoints", () => {
  test.each(ICON_IDS)("parses %s into finite points", (id) => {
    const pts = pathPoints(ICONS[id])
    expect(pts.length).toBeGreaterThan(2)
    expect(pts.every((p) => p.length === 2 && p.every(Number.isFinite))).toBe(true)
  })

  test("survives malformed input", () => {
    expect(pathPoints("")).toEqual([])
    expect(pathPoints("M1 2 L")).toEqual([[1, 2]])
    expect(pathPoints("Q1 2 3 4").every((p) => p.every(Number.isFinite))).toBe(true)
  })
})

describe("inPoly", () => {
  const square: Pt[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]

  test("inside and outside a square", () => {
    expect(inPoly(square, 0.5, 0.5)).toBe(true)
    expect(inPoly(square, 1.5, 0.5)).toBe(false)
    expect(inPoly(square, -0.1, 0.5)).toBe(false)
    expect(inPoly(square, 0.5, 2)).toBe(false)
  })

  test("concave polygon", () => {
    const u: Pt[] = [
      [0, 0],
      [3, 0],
      [3, 3],
      [2, 3],
      [2, 1],
      [1, 1],
      [1, 3],
      [0, 3],
    ]
    expect(inPoly(u, 0.5, 2)).toBe(true)
    expect(inPoly(u, 1.5, 2)).toBe(false)
    expect(inPoly(u, 1.5, 0.5)).toBe(true)
  })

  test("empty polygon contains nothing", () => {
    expect(inPoly([], 0, 0)).toBe(false)
  })
})

describe("tabGeometries", () => {
  test.each(ICON_IDS)("%s builds finite, non-empty geometries", (id) => {
    const geos = tabGeometries(ICONS[id])
    expect(geos).toHaveLength(4)
    for (const geo of geos) {
      const pos = geo.getAttribute("position")
      const nor = geo.getAttribute("normal")
      expect(pos.count).toBeGreaterThan(0)
      expect(allFinite(pos.array)).toBe(true)
      expect(allFinite(nor.array)).toBe(true)
      geo.dispose()
    }
  })

  test("is deterministic", () => {
    const a = tabGeometries(ICONS.heart).map((g) => Array.from(g.getAttribute("position").array))
    const b = tabGeometries(ICONS.heart).map((g) => Array.from(g.getAttribute("position").array))
    expect(a).toEqual(b)
  })

  test.each([
    ["no icon", null],
    ["garbage", "<script>"],
    ["unclosed", "M4 4 L20 4 L12 20"],
    ["out of bounds", "M0 0 L24 0 L12 20z"],
    ["oversized", "M4 4" + " L20 4".repeat(400) + "z"],
  ] as const)("%s falls back to a plain tab", (_name, d) => {
    const geos = tabGeometries(d)
    expect(geos).toHaveLength(3)
    for (const geo of geos) {
      expect(geo.getAttribute("position").count).toBeGreaterThan(0)
      expect(allFinite(geo.getAttribute("position").array)).toBe(true)
      geo.dispose()
    }
  })

  test("a custom validated path is cut", () => {
    const geos = tabGeometries("M6 6h12v12H6z")
    expect(geos).toHaveLength(4)
    for (const geo of geos) geo.dispose()
  })
})

describe("measured constants", () => {
  test("PRINT_LENGTH is the length of the print profile", () => {
    expect(PRINT_LENGTH).toBeCloseTo(lathe(PROFILE.print, 220).length, 3)
  })

  test("TAB height is the distance between its ends", () => {
    expect(TAB.height).toBeCloseTo(TAB.bottom - TAB.top, 12)
    expect(TAB).toMatchObject({ topRadius: 0.25, bottomRadius: 0.27, iconY: 0.36, iconSize: 0.24 })
  })
})

describe("lathe", () => {
  test.each([
    ["bottom", PROFILE.bottom, 90],
    ["print", PROFILE.print, 220],
    ["rim", PROFILE.rim, 140],
  ] as const)("%s has a positive length and finite positions", (_name, pts, n) => {
    const { geo, length } = lathe(pts, n)
    expect(length).toBeGreaterThan(0)
    expect(allFinite(geo.getAttribute("position").array)).toBe(true)
    expect(Array.from(lathe(pts, n).geo.getAttribute("position").array)).toEqual(
      Array.from(geo.getAttribute("position").array),
    )
  })

  test("bottomUv maps the bottom into the unit square", () => {
    const { geo } = lathe(PROFILE.bottom, 90)
    bottomUv(geo)
    const uv = Array.from(geo.getAttribute("uv").array)
    expect(uv.every((x) => Number.isFinite(x) && x >= 0 && x <= 1)).toBe(true)
  })
})

test("rivetGeometry is finite", () => {
  expect(allFinite(rivetGeometry().getAttribute("position").array)).toBe(true)
})
