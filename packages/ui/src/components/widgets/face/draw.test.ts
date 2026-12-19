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
import { cleanPath, formatPath, parsePath, transformPath } from "./path"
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

  test("colours are tone names only", () => {
    const out = parseWidget(card({ kind: "draw", shapes: [{ d: leaf.d, fill: "crimson", stroke: "var(--x)" }] }))
    if (!out.ok) throw new Error("not read")
    expect(out.value.face?.picture).toEqual({ kind: "draw", shapes: [{ d: leaf.d, fill: "accent" }] })
    expect(out.errors.map((e) => e.code)).toEqual(["enum", "enum"])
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
    for (const name of materialIcons) {
      const cmds = parsePath(faceIconPath(name), { chars: 100_000, commands: 100_000 })
      if (!cmds) throw new Error(name)
      const abs = cmds.filter((c) => c.c === "M" || c.c === "L" || c.c === "C" || c.c === "Q" || c.c === "T")
      for (const { v } of abs) for (const x of v) expect(x >= -1 && x <= 257, name).toBe(true)
    }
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

  test("transform scales and moves absolute points only", () => {
    const cmds = parsePath("M960-960h-480v480a10 20 0 0 1 10 10l5 5Z")
    if (!cmds) throw new Error("not read")
    expect(formatPath(transformPath(cmds, 256 / 960, 0, 256), 1)).toBe("M256 0h-128v128a2.7 5.3 0 0 1 2.7 2.7l1.3 1.3Z")
  })
})
