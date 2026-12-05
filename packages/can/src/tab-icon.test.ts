import { describe, expect, test } from "bun:test"
import { ICON_IDS, ICONS } from "./catalog"
import { seeded } from "./random"
import {
  TAB_ICON_LIMITS,
  pathPoints,
  tabIconOutline,
  tracePath,
  validateTabIcon,
  type TabIconProblem,
} from "./tab-icon"

const reasonOf = (d: unknown): TabIconProblem | "ok" => {
  const r = validateTabIcon(d)
  return r.ok ? "ok" : r.reason
}

describe("validateTabIcon accepts", () => {
  test.each(ICON_IDS)("the catalog icon %s", (id) => {
    expect(validateTabIcon(ICONS[id])).toEqual({ ok: true, d: ICONS[id] })
  })

  test.each([
    ["absolute lines", "M4 4 L20 4 L12 20 Z"],
    ["relative lines and commas", "m4,4 l16,0 l-8,16 z"],
    ["implicit repeats", "M4 4 20 4 12 20z"],
    ["horizontal and vertical", "M6 6h12v12H6z"],
    ["quadratic and smooth", "M4 12Q12 2 20 12T4 12z"],
    ["cubic and smooth", "M4 12C4 4 20 4 20 12S4 20 4 12z"],
    ["packed arc flags", "M6 12a6 6 0 1012 0a6 6 0 10-12 0z"],
    ["exponents", "M4e0 4E0L2.0e1 4L1.2e+1 2e1z"],
    ["leading dots", "M4 4L20 4L12 20L.5e1 4.5z"],
    ["surrounding whitespace", "\n\t M4 4 L20 4 L12 20 z \r\n"],
  ])("%s", (_name, d) => {
    expect(reasonOf(d)).toBe("ok")
  })
})

describe("validateTabIcon rejects", () => {
  test.each([
    ["not a string", 42, "not-text"],
    ["null", null, "not-text"],
    ["empty", "", "empty"],
    ["only spaces", "   ", "empty"],
    ["oversized", "M4 4" + " L20 4".repeat(400) + "z", "too-long"],
    ["one byte over", "M4 4L20 4L12 20z" + " ".repeat(TAB_ICON_LIMITS.bytes), "too-long"],
    ["markup", '<path d="M4 4z"/>', "bad-character"],
    ["script", "M4 4<script>alert(1)</script>z", "bad-character"],
    ["NaN", "M NaN 4 L20 4 L12 20z", "bad-character"],
    ["Infinity", "M4 4 L Infinity 4 L12 20z", "bad-character"],
    ["huge exponent", "M4 4 L1e400 4 L12 20z", "bad-number"],
    ["empty exponent", "M4 4 L1e 4 L12 20z", "bad-number"],
    ["long number", "M4 4 L" + "0".repeat(30) + "1 4 L12 20z", "bad-number"],
    ["lone sign", "M4 4 L- 4 L12 20z", "bad-number"],
    ["bad arc flag", "M6 12a6 6 0 2 1 12 0z", "bad-number"],
    ["missing arguments", "M4 4 L20", "missing-arguments"],
    ["missing before command", "M4 4 L20 L12 20z", "missing-arguments"],
    ["does not start with M", "L4 4 L20 4 L12 20z", "bad-command"],
    ["unknown letter", "M4 4 X20 4 L12 20z", "bad-character"],
    ["exponent letter as a command", "M4 4 e20 4 L12 20z", "bad-command"],
    ["unclosed", "M4 4 L20 4 L12 20", "not-closed"],
    ["second shape", "M4 4 L20 4 L12 20z M6 6 L8 6 L7 8z", "several-shapes"],
    ["second move", "M4 4 L20 4 M6 6 L8 6z", "several-shapes"],
    ["text after close", "M4 4 L20 4 L12 20z 4 4", "bad-command"],
    ["below the box", "M0 4 L20 4 L12 20z", "out-of-bounds"],
    ["beyond the box", "M4 4 L23.5 4 L12 20z", "out-of-bounds"],
    ["negative", "M4 4 L20 4 L12 -20z", "out-of-bounds"],
    ["curve leaving the box", "M4 12C4 -10 20 -10 20 12z", "out-of-bounds"],
    ["degenerate line", "M4 4 L20 20z", "degenerate"],
    ["a point", "M12 12z", "degenerate"],
    ["deeply repeated commands", "M4 4" + "L5 5".repeat(300) + "z", "too-complex"],
    ["many arc points", "M6 12" + "a5 5 0 1 0 1 0".repeat(40) + "z", "too-complex"],
    ["long zigzag", "M2 2" + "L22 3L2 4".repeat(12) + "L2 22z", "too-complex"],
    ["arc radius that underflows", "M2 2 A1e-170 1e-170 0 0 1 22 2 L12 22z", "bad-number"],
    ["one tiny arc radius", "M2 12 A1e-300 1 0 0 1 22 12 L12 22z", "bad-number"],
    ["arc radius that overflows", "M2 2 A1e200 1e200 0 0 1 22 2 L22 22 L2 22z", "bad-number"],
    ["arc radius past the cap", "M2 2 A1e154 1e154 0 0 1 22 2 L22 22 L2 22z", "bad-number"],
    ["relative move past the cap", "M4 4 L20 4 L12 20 l1001 0 l-1001 0z", "bad-number"],
    ["huge rotation", "M2 12 A5 5 1e300 0 1 22 12 L12 22z", "bad-number"],
  ] as const)("%s", (_name, d, reason) => {
    expect(reasonOf(d)).toBe(reason)
  })

  test.each([
    ["right-to-left override", "M4 4 L20 4‮ L12 20z"],
    ["isolate", "M4 4 ⁦L20 4 L12 20z"],
    ["zero width space", "M4 4​L20 4 L12 20z"],
    ["NUL", "M4 4\u0000L20 4 L12 20z"],
    ["escape", "M4 4\u001bL20 4 L12 20z"],
    ["DEL", "M4 4\u007fL20 4 L12 20z"],
    ["non-breaking space", "M4 4 L20 4 L12 20z"],
    ["full-width digit", "M４ 4 L20 4 L12 20z"],
    ["long s that uppercases to S", "M4 4 L20 4 ſ12 20 12 20z"],
    ["Arabic digits", "M٤ 4 L20 4 L12 20z"],
    ["emoji", "M4 4 L20 4 L12 20z😀"],
  ])("%s", (_name, d) => {
    expect(reasonOf(d)).toBe("bad-character")
  })

  test("a curve that leaves the box between samples", () => {
    const d = "M2 1 Q12 .3298 22 22 L2 22z"
    expect(pathPoints(d).every(([, y]) => y >= 1)).toBe(true)
    expect(reasonOf(d)).toBe("out-of-bounds")
  })

  test("a smooth cubic whose reflected control leaves the box but whose curve does not", () => {
    expect(reasonOf("M4 12C4 4 20 4 20 12S4 20 4 12z")).toBe("ok")
  })

  test("messages carry no content", () => {
    const hostile = "M4 4 <img src=x onerror=alert(1)>"
    const result = validateTabIcon(hostile)
    expect(result.ok).toBe(false)
    expect(JSON.stringify(result)).not.toContain("img")
  })
})

describe("tracePath", () => {
  test("never throws and stays finite on random input", () => {
    const rnd = seeded("tab-icon fuzz")
    const alphabet = "MmLlHhVvCcSsQqTtAaZzEe0123456789.+-, \n‮\u0000"
    for (let run = 0; run < 2000; run++) {
      const len = Math.floor(rnd() * 120)
      let d = ""
      for (let i = 0; i < len; i++) d += alphabet[Math.floor(rnd() * alphabet.length)] ?? ""
      const t = tracePath(d)
      expect(t.points.every((p) => p.every(Number.isFinite))).toBe(true)
      expect(t.points.length).toBeLessThanOrEqual(TAB_ICON_LIMITS.points + 30)
      const r = validateTabIcon(d)
      if (r.ok) expect(tabIconOutline(d).points.length).toBeGreaterThan(2)
    }
  })

  test("the largest inputs end with a reason", () => {
    expect(reasonOf("M4 4" + "1".repeat(1 << 20))).toBe("too-long")
    expect(reasonOf("1".repeat(TAB_ICON_LIMITS.bytes))).toBe("bad-command")
    expect(reasonOf("M" + " ".repeat(TAB_ICON_LIMITS.bytes - 1))).toBe("missing-arguments")
    expect(reasonOf("M4 4" + ",".repeat(2000))).toBe("bad-command")
  })

  test("pathPoints keeps what it read before a problem", () => {
    expect(pathPoints("")).toEqual([])
    expect(pathPoints("M1 2 L")).toEqual([[1, 2]])
    expect(pathPoints("Q1 2 3 4")).toEqual([])
  })

  test("closing returns to the start, so the closing point is dropped", () => {
    expect(pathPoints("M4 4 L20 4 L12 20 L4 4z")).toEqual([
      [4, 4],
      [20, 4],
      [12, 20],
    ])
  })
})
