import { describe, expect, test } from "bun:test"
import { sampleWidgetNow } from "@popcan/storybook-kit"
import { parseWidget } from "../parse"
import { facePlatforms, sizeOf, widgetFaceLabels, type FaceContext, type FacePlatform } from "./context"
import { layoutFace } from "./engine"
import { problems } from "./fit"
import { faceIconPath, materialIcons } from "./icons"
import { faceInput } from "./input"
import type { FaceDrawNode, FaceIconNode } from "./nodes"
import { faceIcons } from "./parse"
import { absolutePath, cleanPath, formatPath, parsePath, transformPath, type PathCommand } from "./path"
import { faceDrawGrid, maxDrawChars, maxDrawShapes, type FaceIconName } from "./schema"

const platforms = Object.keys(facePlatforms) as FacePlatform[]
const sizes = ["s", "m", "l"] as const

function context(platform: FacePlatform, size: (typeof sizes)[number]): FaceContext {
  const { tap, pill, paged, ...rest } = facePlatforms[platform]
  const [w, h] = rest[size]
  return {
    w,
    h,
    size: sizeOf(size, w, h),
    tap,
    pill,
    paged,
    title: "Card",
    labels: widgetFaceLabels,
    values: {},
    pages: {},
    open: new Set(),
    now: sampleWidgetNow,
  }
}

const card = (picture: unknown) => ({
  version: 1,
  id: "d",
  title: "Drawing",
  face: { label: "Now", big: "42", picture },
  blocks: [],
})

const leaf = { d: "M128 128C92 128 68 104 68 68c36 0 60 24 60 60Z", fill: "accent" as const }

describe("draw picture", () => {
  test("reads shapes with tones and keeps the path clean", () => {
    const out = parseWidget(
      card({
        kind: "draw",
        label: "A leaf",
        shapes: [leaf, { d: "M 128,168 V 92", stroke: "ink", width: 10 }, { d: "M0 0L10 10" }],
      }),
    )
    if (!out.ok) throw new Error("not read")
    expect(out.errors).toEqual([])
    expect(out.value.face?.picture).toEqual({
      kind: "draw",
      label: "A leaf",
      shapes: [leaf, { d: "M128 168V92", stroke: "ink", width: 10 }, { d: "M0 0L10 10", fill: "accent" }],
    })
  })

  test("more than 16 shapes is refused, not cut", () => {
    const out = parseWidget(card({ kind: "draw", shapes: Array.from({ length: maxDrawShapes + 1 }, () => leaf) }))
    if (!out.ok) throw new Error("not read")
    expect(out.value.face?.picture).toBeUndefined()
    expect(out.errors).toContainEqual({ path: "face.picture.shapes", code: "too_many" })
    const ok = parseWidget(card({ kind: "draw", shapes: Array.from({ length: maxDrawShapes }, () => leaf) }))
    expect(ok.ok && ok.value.face?.picture?.kind).toBe("draw")
  })

  test("more than 4 KiB of path data is refused, in one shape or across all", () => {
    const long = `M0 0${"L1 1".repeat(maxDrawChars / 4)}`
    const one = parseWidget(card({ kind: "draw", shapes: [{ d: long }] }))
    expect(one.ok && one.value.face?.picture).toBeUndefined()
    expect(one.ok && one.errors).toContainEqual({ path: "face.picture.shapes.0.d", code: "too_long" })
    const part = `M0 0${"L1 1".repeat(maxDrawChars / 4 / maxDrawShapes)}`
    const all = parseWidget(card({ kind: "draw", shapes: Array.from({ length: maxDrawShapes }, () => ({ d: part })) }))
    expect(all.ok && all.value.face?.picture).toBeUndefined()
    expect(all.ok && all.errors).toContainEqual({ path: "face.picture.shapes", code: "too_long" })
  })

  test("a bad shape drops the whole drawing", () => {
    for (const d of ["", "L0 0", "M0 0 javascript:alert(1)", "M0 0Z 5", "url(#a)", "M1e400 0", "M0 0A-1 1 0 0 1 2 2"]) {
      const out = parseWidget(card({ kind: "draw", shapes: [leaf, { d }] }))
      expect(out.ok && out.value.face?.picture).toBeUndefined()
    }
  })

  test("a bad colour or width drops the whole drawing, like a bad path", () => {
    const bad: Record<string, unknown>[] = [
      { fill: "crimson" },
      { stroke: "var(--x)" },
      { fill: "accent", stroke: "white" },
      { stroke: "ink", width: 100 },
      { stroke: "ink", width: 0.1 },
      { stroke: "ink", width: "12" },
      { fill: 3 },
    ]
    for (const extra of bad) {
      const out = parseWidget(card({ kind: "draw", shapes: [leaf, { d: leaf.d, ...extra }] }))
      if (!out.ok) throw new Error("not read")
      expect(out.value.face?.picture, JSON.stringify(extra)).toBeUndefined()
      expect(out.errors.length, JSON.stringify(extra)).toBeGreaterThan(0)
    }
    const fine = parseWidget(card({ kind: "draw", shapes: [{ d: leaf.d, stroke: "ink", width: 32, fill: null }] }))
    expect(fine.ok && fine.value.face?.picture).toEqual({
      kind: "draw",
      shapes: [{ d: leaf.d, stroke: "ink", width: 32 }],
    })
  })

  test("each shape caps its raw text, the total caps the cleaned paths", () => {
    const padded = `M0 0${" ".repeat(maxDrawChars - 10)}L1 1`
    expect(padded.length).toBeLessThanOrEqual(maxDrawChars)
    const two = parseWidget(card({ kind: "draw", shapes: [{ d: padded }, { d: padded }] }))
    expect(two.ok && two.value.face?.picture).toEqual({
      kind: "draw",
      shapes: [
        { d: "M0 0L1 1", fill: "accent" },
        { d: "M0 0L1 1", fill: "accent" },
      ],
    })
    const short = `M1e4 1e4${" L1e4 1e4".repeat(400)}`
    expect(short.length).toBeLessThanOrEqual(maxDrawChars)
    const grown = parseWidget(card({ kind: "draw", shapes: [{ d: short }] }))
    expect(grown.ok && grown.value.face?.picture).toBeUndefined()
    expect(grown.ok && grown.errors).toContainEqual({ path: "face.picture.shapes", code: "too_long" })
  })

  test("separators are ASCII whitespace and commas only", () => {
    expect(cleanPath("M0,0\tL1\n1\r2\f3")).toBe("M0 0L1 1 2 3")
    for (const sep of ["\u00a0", "\ufeff", "\u2028", "\u3000", "\v"]) expect(cleanPath(`M0${sep}0`)).toBeUndefined()
  })

  test("fits every platform frame and draws on the 256 grid in palette roles", () => {
    const def = parseWidget(
      card({ kind: "draw", label: "A leaf", shapes: [leaf, { d: "M128 168V92", stroke: "ink" }] }),
    )
    if (!def.ok) throw new Error("not read")
    const bad: string[] = []
    for (const platform of platforms)
      for (const size of sizes) {
        const c = context(platform, size)
        const nodes = layoutFace(faceInput(def.value), c)
        const drawn = nodes.find((n): n is FaceDrawNode => n.kind === "draw" && n.slot === "picture")
        if (!drawn) {
          bad.push(`${platform} ${size}: no drawing`)
          continue
        }
        expect(drawn.grid).toBe(faceDrawGrid)
        expect(drawn.w).toBe(drawn.h)
        expect(drawn.shapes).toEqual([
          { d: leaf.d, fill: "accent" },
          { d: "M128 168V92", stroke: "ink", width: 12 },
        ])
        for (const at of problems(nodes, c, true)) bad.push(`${platform} ${size}: ${at}`)
      }
    expect(bad).toEqual([])
  })
})

describe("Material Symbols", () => {
  test("names carry the ms: prefix and every one is a face icon", () => {
    expect(materialIcons.length).toBeGreaterThanOrEqual(250)
    for (const name of materialIcons) {
      expect(name).toMatch(/^ms:[a-z0-9_]+$/)
      expect(faceIcons).toContain(name)
    }
  })

  test("every outline reads as a path inside the 256 grid", () => {
    const outside: string[] = []
    for (const name of materialIcons) {
      const cmds = parsePath(faceIconPath(name), { chars: 100_000, commands: 100_000 })
      if (!cmds) throw new Error(name)
      if (cmds[0]?.c !== "M") outside.push(`${name} starts with ${cmds[0]?.c}`)
      const [x0, y0, x1, y1] = bounds(cmds)
      if (x0 < -1 || y0 < -1 || x1 > 257 || y1 > 257)
        outside.push(`${name} ${[x0, y0, x1, y1].map(Math.round).join(",")}`)
      if (x1 - x0 < 64 && y1 - y0 < 64) outside.push(`${name} too small`)
    }
    expect(outside).toEqual([])
  })

  test("outlines are whole numbers and stay small enough for 1 MiB cards", () => {
    let total = 0
    for (const name of materialIcons) {
      const d = faceIconPath(name)
      total += d.length
      expect(d, name).not.toMatch(/\./)
    }
    expect(total).toBeLessThanOrEqual(100_000)
  })

  test("an unknown or inherited name has no outline", () => {
    for (const name of ["ms:__proto__", "ms:constructor", "toString", "ms:"])
      expect(faceIconPath(name as FaceIconName)).toBe("")
  })

  test("every icon is drawn at every platform frame", () => {
    const bad: string[] = []
    for (const icon of materialIcons) {
      const def = parseWidget(card({ kind: "icon", icon }))
      if (!def.ok || def.errors.length > 0) throw new Error(icon)
      for (const platform of platforms)
        for (const size of sizes) {
          const c = context(platform, size)
          const nodes = layoutFace(faceInput(def.value), c)
          const drawn = nodes.find((n): n is FaceIconNode => n.kind === "icon" && n.slot === "picture")
          if (drawn?.icon !== icon) bad.push(`${icon} ${platform} ${size}: missing`)
          else if (drawn.x < -12 || drawn.y < -12 || drawn.x + drawn.w > c.w + 12 || drawn.y + drawn.h > c.h + 12)
            bad.push(`${icon} ${platform} ${size}: outside`)
        }
    }
    expect(bad).toEqual([])
  })

  test("row and button icons take them too", () => {
    const out = parseWidget({
      ...card({ kind: "icon", icon: "ms:home" }),
      face: {
        rows: [{ title: "Home", icon: "ms:home" }],
        buttons: [{ label: "Scan", icon: "ms:qr_code_scanner", action: "scan" }],
      },
    })
    expect(out.ok && out.errors).toEqual([])
  })
})

function bounds(cmds: readonly PathCommand[]): [number, number, number, number] {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  const add = (x: number, y: number) => {
    x0 = Math.min(x0, x)
    y0 = Math.min(y0, y)
    x1 = Math.max(x1, x)
    y1 = Math.max(y1, y)
  }
  let [cx, cy, sx, sy] = [0, 0, 0, 0]
  cmds.forEach(({ c, v }, n) => {
    const rel = c !== c.toUpperCase() && n > 0
    const ox = rel ? cx : 0
    const oy = rel ? cy : 0
    switch (c.toLowerCase()) {
      case "z":
        ;[cx, cy] = [sx, sy]
        return
      case "h":
        cx = ox + (v[0] ?? 0)
        break
      case "v":
        cy = oy + (v[0] ?? 0)
        break
      case "a": {
        const [rx0 = 0, ry0 = 0, turn = 0, large = 0, sweep = 0, ex = 0, ey = 0] = v
        const [x2, y2] = [ox + ex, oy + ey]
        for (const [px, py] of arcPoints(cx, cy, rx0, ry0, turn, large, sweep, x2, y2)) add(px, py)
        ;[cx, cy] = [x2, y2]
        break
      }
      default:
        for (let k = 0; k + 1 < v.length; k += 2) add(ox + (v[k] ?? 0), oy + (v[k + 1] ?? 0))
        cx = ox + (v[v.length - 2] ?? 0)
        cy = oy + (v[v.length - 1] ?? 0)
    }
    add(cx, cy)
    if (c.toLowerCase() === "m") [sx, sy] = [cx, cy]
  })
  return [x0, y0, x1, y1]
}

function boxOf(d: string) {
  const cmds = parsePath(d)
  if (!cmds) throw new Error(d)
  return bounds(cmds).map((x) => Math.round(x))
}

function angle(ux: number, uy: number, vx: number, vy: number) {
  return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
}

function arcPoints(
  x1: number,
  y1: number,
  rx: number,
  ry: number,
  turn: number,
  large: number,
  sweep: number,
  x2: number,
  y2: number,
): [number, number][] {
  if (rx === 0 || ry === 0 || (x1 === x2 && y1 === y2)) return [[x2, y2]]
  const phi = (turn * Math.PI) / 180
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)]
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const xp = cos * dx + sin * dy
  const yp = -sin * dx + cos * dy
  let [ax, ay] = [Math.abs(rx), Math.abs(ry)]
  const grow = (xp * xp) / (ax * ax) + (yp * yp) / (ay * ay)
  if (grow > 1) [ax, ay] = [ax * Math.sqrt(grow), ay * Math.sqrt(grow)]
  const num = ax * ax * ay * ay - ax * ax * yp * yp - ay * ay * xp * xp
  const den = ax * ax * yp * yp + ay * ay * xp * xp
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den))
  const cxp = (k * ax * yp) / ay
  const cyp = (-k * ay * xp) / ax
  const ccx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const ccy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const t1 = angle(1, 0, (xp - cxp) / ax, (yp - cyp) / ay)
  let dt = angle((xp - cxp) / ax, (yp - cyp) / ay, (-xp - cxp) / ax, (-yp - cyp) / ay)
  if (!sweep && dt > 0) dt -= 2 * Math.PI
  if (sweep && dt < 0) dt += 2 * Math.PI
  return Array.from({ length: 65 }, (_, i) => {
    const t = t1 + (dt * i) / 64
    const [ex, ey] = [ax * Math.cos(t), ay * Math.sin(t)]
    return [cos * ex - sin * ey + ccx, sin * ex + cos * ey + ccy]
  })
}

function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1_664_525 + 1_013_904_223) >>> 0
    return s / 2 ** 32
  }
}

const alphabet = "MmLlHhVvCcSsQqTtAaZz0123456789.,-+eE \n\tXx#()<>:;/\\\"'%&"

describe("path parser fuzz", () => {
  const seeds = Array.from({ length: 8 }, (_, i) => i + 1)

  test.each(seeds)("random text never throws and clean output is stable (seed %i)", (seed) => {
    const next = random(seed)
    for (let i = 0; i < 4000; i += 1) {
      const n = Math.floor(next() * 80)
      let d = ""
      for (let k = 0; k < n; k += 1) d += alphabet[Math.floor(next() * alphabet.length)]
      const out = cleanPath(d)
      if (out === undefined) continue
      expect(out).toMatch(/^[MmLlHhVvCcSsQqTtAaZz0-9.\s-]+$/)
      expect(cleanPath(out)).toBe(out)
    }
  })

  test.each(seeds)("mutated real outlines never throw and stay stable (seed %i)", (seed) => {
    const next = random(seed)
    const sources = materialIcons.slice(0, 40).map(faceIconPath)
    for (let i = 0; i < 1500; i += 1) {
      const base = sources[Math.floor(next() * sources.length)] ?? ""
      const at = Math.floor(next() * base.length)
      const cut = Math.floor(next() * 4)
      const put = alphabet[Math.floor(next() * alphabet.length)] ?? ""
      const d = base.slice(0, at) + put + base.slice(at + cut)
      const out = cleanPath(d, { chars: 100_000, commands: 100_000 })
      if (out !== undefined) expect(cleanPath(out, { chars: 100_000, commands: 100_000 })).toBe(out)
    }
  })

  test("non-strings and huge inputs are refused without work", () => {
    for (const bad of [undefined, null, 5, {}, []] as unknown[]) expect(parsePath(bad as string)).toBeUndefined()
    expect(parsePath("M0 0".padEnd(5000, " "))).toBeUndefined()
    expect(parsePath(`M0 0${"L1 1".repeat(600)}`, { commands: 100 })).toBeUndefined()
  })

  test("a leading relative move is absolute, as in SVG, and is moved", () => {
    const cmds = parsePath("m480-480 10 10zm20 0l5 5")
    if (!cmds) throw new Error("not read")
    expect(formatPath(transformPath(cmds, 256 / 960, 0, 256), 1)).toBe("M128 128l2.7 2.7zm5.3 0l1.3 1.3")
    expect(bounds(transformPath(cmds, 256 / 960, 0, 256)).map((x) => Math.round(x * 10) / 10)).toEqual([
      128, 128, 134.7, 130.7,
    ])
  })

  test("bounds follow relative points, subpaths and arcs", () => {
    expect(boxOf("m10 10h20v20h-20z")).toEqual([10, 10, 30, 30])
    expect(boxOf("M10 10l5 5zm-5 0l1 1")).toEqual([5, 10, 15, 15])
    expect(boxOf("M0 50a50 50 0 0 1 100 0")).toEqual([0, 0, 100, 50])
    expect(boxOf("M0 0c0 10 10 10 10 0s10-10 10 0q5 5 10 0t10 0")).toEqual([0, -10, 40, 10])
  })

  test("absolute form follows relative points and subpaths", () => {
    const cmds = parsePath("m10 10h5v5l-5 5zm2 2c1 1 2 2 3 3s1 1 2 2q1 1 2 2t1 1a1 1 0 0 1 2 2")
    if (!cmds) throw new Error("not read")
    expect(formatPath(absolutePath(cmds))).toBe(
      "M10 10H15V15L10 20ZM12 12C13 13 14 14 15 15S16 16 17 17Q18 18 19 19T20 20A1 1 0 0 1 22 22",
    )
  })

  test("transform scales and moves absolute points only", () => {
    const cmds = parsePath("M960-960h-480v480a10 20 0 0 1 10 10l5 5Z")
    if (!cmds) throw new Error("not read")
    expect(formatPath(transformPath(cmds, 256 / 960, 0, 256), 1)).toBe("M256 0h-128v128a2.7 5.3 0 0 1 2.7 2.7l1.3 1.3Z")
  })
})
