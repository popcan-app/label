import { describe, expect, test } from "bun:test"
import { sampleFaces, sampleWidgetNow } from "@popcan/storybook-kit"
import {
  isWidgetColor,
  widgetGlass,
  widgetPaletteFrom,
  widgetPaletteNames,
  widgetPalettes,
  widgetArtColors,
  dimArt,
} from "@popcan/tokens/widgets"
import { contrast } from "@popcan/tokens/contrast"
import { codeColors, sampleOwnColors, samplePhotoTones } from "@popcan/tokens/widget-samples"
import { parseWidget } from "../parse"
import type { WidgetDefinition } from "../schema"
import { facePlatforms, sizeOf, widgetFaceLabels, type FaceContext, type FacePlatform, type FaceSize } from "./context"
import { layoutFace } from "./engine"
import { faceInput } from "./input"
import { problems, shifts, withValue } from "./fit"
import type { FaceNode } from "./nodes"
import { faceFigures, faceScenes } from "./schema"
import { countLines } from "./text"
import { nextFaceValue } from "./values"

const platforms = Object.keys(facePlatforms) as FacePlatform[]
const sizes = ["s", "m", "l"] as const

export function read(raw: unknown): WidgetDefinition {
  const parsed = parseWidget(raw)
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.errors))
  expect(parsed.errors).toEqual([])
  return parsed.value
}

function context(
  platform: FacePlatform,
  size: FaceSize,
  title: string,
  frame?: readonly [number, number],
): FaceContext {
  const { tap, pill, paged, ...rest } = facePlatforms[platform]
  const [w, h] = frame ?? rest[size]
  return {
    w,
    h,
    size: sizeOf(size, w, h),
    tap,
    pill,
    paged,
    title,
    labels: widgetFaceLabels,
    values: {},
    pages: {},
    open: new Set(),
    now: sampleWidgetNow,
  }
}

const long = {
  label: "Shipment from the Amsterdam Central warehouse",
  title: "The courier could not find the entrance and will try again on Thursday afternoon",
  detail: "Left with the neighbour on the second floor, flat twenty four",
  note: "Left with the neighbour on the second floor, flat twenty four",
  value: "Rescheduled for now",
  button: "Remind me tomorrow morning",
}

type Stress = "normal" | "long" | "short" | "bare"
type Dict = Record<string, unknown>
const list = (v: unknown) => (Array.isArray(v) ? (v as Dict[]) : [])

function strain(raw: Dict, how: Stress): Dict {
  if (how === "normal") return raw
  const word = (key: string, v: unknown) => {
    if (how === "long")
      return key === "big" ? (/\d/.test(String(v)) ? "$112,480.50" : "Wednesday evening") : long[key as "label"]
    return key === "big" ? "1" : "OK"
  }
  const rows = (r: Dict): Dict =>
    how === "long"
      ? {
          ...r,
          title: `${String(r.title)} and everything that came with it`,
          short: undefined,
          ...(r.detail ? { detail: long.detail } : {}),
          ...(r.value ? { value: long.value } : {}),
        }
      : {
          ...r,
          title: "Tea",
          short: undefined,
          ...(r.detail ? { detail: "1" } : {}),
          ...(r.value ? { value: "1" } : {}),
        }
  const button = (b: Dict): Dict =>
    Object.assign({}, b, { label: how === "long" ? long.button : "Go", short: undefined })
  const words = (d: Dict): Dict => {
    const out: Dict = { ...d }
    for (const key of ["label", "big", "title", "detail", "note"]) {
      if (d[key] === undefined) continue
      out[key] = how === "bare" ? (key === "big" || key === "title" ? d[key] : undefined) : word(key, d[key])
    }
    if (d.rows)
      out.rows = how === "bare" ? [] : how === "short" ? list(d.rows).slice(0, 1).map(rows) : list(d.rows).map(rows)
    if (d.buttons) out.buttons = how === "bare" ? [] : list(d.buttons).map(button)
    return out
  }
  const face = words(raw.face as Dict)
  for (const size of sizes) if (face[size]) face[size] = words(face[size] as Dict)
  const part = (x: Dict): Dict => ({
    ...x,
    ...(x.title ? { title: how === "long" ? long.title : "Tea" } : {}),
    ...(x.label ? { label: how === "long" ? long.label : "Tea" } : {}),
    ...(x.text ? { text: how === "long" ? "$112,480.50" : "1" } : {}),
  })
  const blocks = list(raw.blocks).map((b) => {
    const out: Dict = Object.assign({}, b)
    if (how === "bare") {
      if (b.type === "check" || b.type === "scroll") out.items = []
      return out
    }
    for (const key of ["items", "options", "parts"]) if (b[key]) out[key] = list(b[key]).map(part)
    if (b.button) out.button = how === "long" ? "Send it right away now" : "Go"
    if (b.to) out.to = how === "long" ? long.label : "A"
    if (typeof b.value === "number" && how === "long")
      Object.assign(out, { value: 123456.5, goal: 999999, unit: "millilitres" })
    return out
  })
  return JSON.parse(JSON.stringify({ ...raw, face, blocks })) as Dict
}

const samples = Object.entries(sampleFaces) as unknown as [string, Dict][]
const stresses: Stress[] = ["normal", "long", "short", "bare"]
const extra: Record<string, readonly [number, number]> = { narrow: [148, 168], wide: [430, 168], tall: [300, 400] }

test("at least 25 widgets", () => {
  expect(samples.length).toBeGreaterThanOrEqual(25)
})

describe.each(samples)("%s", (_, raw) => {
  test("fits in every size, on every platform, with any text", () => {
    const bad: string[] = []
    for (const stress of stresses) {
      const def = read(strain(raw, stress))
      const input = faceInput(def)
      for (const platform of platforms)
        for (const size of sizes)
          for (const at of problems(
            layoutFace(input, context(platform, size, def.title)),
            context(platform, size, def.title),
            stress === "normal",
          ))
            bad.push(`${platform} ${size} ${stress}: ${at}`)
      for (const [name, frame] of Object.entries(extra)) {
        const c = context("web", name === "tall" ? "l" : name === "wide" ? "m" : "s", def.title, frame)
        for (const at of problems(layoutFace(input, c), c, false)) bad.push(`${name} ${stress}: ${at}`)
      }
    }
    expect(bad).toEqual([])
  })

  test("the picture is part of the card, never a small icon on it", () => {
    const def = read(raw)
    const kind = def.face?.picture?.kind
    if (kind !== "figure" && kind !== "art" && kind !== "icon") return
    const bad: string[] = []
    for (const platform of platforms)
      for (const size of sizes) {
        const c = context(platform, size, def.title)
        const picture = layoutFace(faceInput(def), c).filter((n) => n.slot === "picture")
        if (picture.length === 0) continue
        const top = Math.min(...picture.map((n) => n.y))
        const foot = Math.max(...picture.map((n) => n.y + n.h))
        const left = Math.min(...picture.map((n) => n.x))
        const right = Math.max(...picture.map((n) => n.x + n.w))
        const share = ((foot - top) * (right - left)) / (c.w * c.h)
        const wide = right - left > c.w * 0.6
        if ((share < 0.1 && !wide) || Math.max(foot - top, right - left) < (size === "s" ? 46 : 64))
          bad.push(`${platform} ${size}: ${share.toFixed(2)} of the card`)
      }
    expect(bad).toEqual([])
  })

  test("a tap moves nothing", () => {
    const def = read(raw)
    const input = faceInput(def)
    const bad: string[] = []
    for (const platform of platforms)
      for (const size of sizes) {
        const c = context(platform, size, def.title)
        const before = layoutFace(input, c)
        const walk = (nodes: readonly FaceNode[]): void => {
          for (const n of nodes) {
            if (n.kind === "scroll") walk(n.nodes)
            let next = c
            if (n.kind === "input") {
              const block = input.blocks.find((b) => b.path === n.path)
              if (block)
                next = withValue(c, n.path, nextFaceValue(block.def, undefined, { kind: "prompt", text: "Hello" }))
            } else if (n.kind !== "tap") continue
            else if (n.target.kind === "page") next = { ...c, pages: { [n.target.key]: n.target.to } }
            else if (n.target.kind === "action") {
              const { path, value } = n.target
              const block = input.blocks.find((b) => b.path === path)
              if (!block || !value) continue
              next = withValue(c, path, nextFaceValue(block.def, undefined, value))
            } else if (n.target.kind === "open" && n.target.key.startsWith("blocks."))
              next = { ...withValue(c, n.target.key, { secret: { text: "4711" } }), open: new Set([n.target.key]) }
            else continue
            const after = layoutFace(input, next)
            for (const at of [...shifts(before, after), ...problems(after, next, false)])
              bad.push(`${platform} ${size}: ${at}`)
          }
        }
        walk(before)
      }
    expect([...new Set(bad)]).toEqual([])
  })
})

describe("every picture", () => {
  const data: Dict = {
    value: 40,
    max: 100,
    values: [3, 5, 2, 8, 4, 6, 7],
    parts: [
      { label: "A", value: 3 },
      { label: "B", value: 1 },
    ],
    grid: [
      [0, 1, 2],
      [3, 4, 0],
    ],
    spans: [{ from: 9, to: 11 }],
    ranges: [{ label: "Mon", low: 2, high: 9 }],
    labels: ["A", "B"],
    marks: [1],
  }
  const faces: [string, Dict][] = [
    ...faceFigures.map((figure): [string, Dict] => [
      figure,
      {
        kind: "figure",
        figure,
        label: "Data",
        ...data,
        ...(figure === "dots" || figure === "pills" || figure === "doors" || figure === "coaches"
          ? { value: 3, max: 8 }
          : {}),
      },
    ]),
    ...faceScenes.map((scene): [string, Dict] => [`scene ${scene}`, { kind: "scene", scene }]),
  ]
  test.each(faces)("%s fits in every size", (_, picture) => {
    const def = read({
      version: 1,
      id: "p",
      title: "Picture",
      face: { label: "Now", big: "42", detail: "Since Monday", picture, rows: [{ title: "One", value: "1" }] },
      blocks: [],
    })
    const bad: string[] = []
    for (const platform of platforms)
      for (const size of sizes) {
        const c = context(platform, size, def.title)
        const nodes = layoutFace(faceInput(def), c)
        expect(nodes.some((n) => n.kind === "draw")).toBe(true)
        for (const at of problems(nodes, c, true)) bad.push(`${platform} ${size}: ${at}`)
      }
    expect(bad).toEqual([])
  })

  test("empty and extreme data never break a drawing", () => {
    for (const figure of faceFigures)
      for (const value of [0, -5, 1e15])
        for (const size of sizes) {
          const c = context("web", size, "T")
          const picture = {
            kind: "figure" as const,
            figure,
            label: "Data",
            value,
            max: 1,
            values: [value],
            parts: [{ label: "A", value: 0 }],
            grid: [[0]],
            spans: [{ from: 0, to: 24 }],
            ranges: [{ label: "A", low: value, high: value }],
          }
          expect(
            problems(layoutFace({ face: { big: "0", picture }, blocks: [] }, c), c, false).filter((p) =>
              p.startsWith("broken"),
            ),
          ).toEqual([])
        }
  })
})

const art = (name: string, dark: boolean) => {
  const hex = widgetArtColors[name as keyof typeof widgetArtColors]
  return dark ? dimArt(hex) : hex
}

describe("contrast on the drawn card", () => {
  const glass = widgetGlass(samplePhotoTones)

  test("every text is at least 4.5:1 on what it stands on, in every palette and theme", () => {
    const palettes = [
      ...widgetPaletteNames.map((n) => [n, widgetPalettes[n]] as const),
      ...sampleOwnColors.flatMap((hex) => {
        const p = isWidgetColor(hex) ? widgetPaletteFrom(hex) : undefined
        return p ? [[hex, p] as const] : []
      }),
    ]
    const seen = new Set<string>()
    for (const [, raw] of samples) {
      const def = read(raw)
      const weather = def.face?.picture?.kind === "scene" && def.face.picture.scene !== "box"
      for (const platform of platforms)
        for (const size of sizes) {
          const nodes = layoutFace(faceInput(def), context(platform, size, def.title))
          const visit = (all: readonly FaceNode[], under?: string) => {
            all.forEach((n, i) => {
              if (n.kind === "scroll") visit(n.nodes, groundAt(all.slice(0, i), n) ?? "base")
              if (n.kind !== "text") return
              const on = n.ground ?? groundAt(all.slice(0, i), n) ?? under ?? "base"
              seen.add(`${n.color} ${on}`)
              if (weather && on === "base") seen.add(`${n.color} cloud`)
            })
          }
          visit(nodes)
        }
    }
    const bad: string[] = []
    for (const [name, p] of palettes)
      for (const theme of ["light", "dark"] as const) {
        const s = p[theme]
        const color = (role: string): string | undefined => {
          if (role.startsWith("art-")) return art(role.slice(4), theme === "dark")
          if (role === "code-paper") return codeColors.paper
          if (role === "code-ink") return codeColors.ink
          if (role.startsWith("p-")) return s.onPanel[role.slice(2) as "ink"]
          if (role.startsWith("g-")) return glass[role.slice(2) as "ink"]
          return role === "glass" ? codeColors.ink : s[role as "ink"]
        }
        for (const pair of seen) {
          const [ink = "", ground = ""] = pair.split(" ")
          const [a, b] = [color(ink), color(ground)]
          if (!a || !b) bad.push(`unknown ${pair}`)
          else if (ground !== "glass" && contrast(a, b) < 4.5)
            bad.push(`${name} ${theme} ${pair} ${contrast(a, b).toFixed(2)}`)
        }
      }
    expect(bad).toEqual([])
  })
})

function groundAt(before: readonly FaceNode[], t: FaceNode): string | undefined {
  const [x, y] = [t.x + Math.min(6, t.w / 2), t.y + t.h / 2]
  const under = before.findLast(
    (n) => (n.kind === "box" || n.kind === "glass") && x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h,
  )
  return under?.kind === "box" ? under.fill : under?.kind === "glass" ? "glass" : undefined
}

describe("a secret", () => {
  const def = read({
    version: 1,
    id: "r",
    title: "Ticket",
    face: { title: "Row 4, seat 11", picture: { kind: "icon", icon: "lock-simple" } },
    blocks: [{ type: "reveal", label: "Code", button: "Show code", shape: "text" }],
  })
  test.each(["4711", "PLKT-9920-AXQ7", "correct horse battery staple and a very long tail that goes on and on"])(
    "%s is shown whole after the tap and not before it",
    (secret) => {
      for (const platform of platforms)
        for (const size of sizes) {
          const c = context(platform, size, def.title)
          const held = withValue(c, "blocks.0", { secret: { text: secret } })
          expect(JSON.stringify(layoutFace(faceInput(def), held))).not.toContain(secret)
          const open = { ...held, open: new Set(["blocks.0"]) }
          const nodes = layoutFace(faceInput(def), open)
          const shown = nodes.find((n) => n.kind === "text" && n.value === secret)
          if (shown?.kind !== "text") throw new Error(`${platform} ${size}: not shown`)
          expect(countLines(secret, shown.type, shown.w)).toBeLessThanOrEqual(shown.lines)
          expect(problems(nodes, open, false)).toEqual([])
        }
    },
  )
})

describe("a block the kit does not know", () => {
  const text =
    "Two parcels wait at the corner shop until Friday evening, bring the pickup code and a passport with you to the counter"
  const faces = {
    free: { title: "Parcels" },
    words: { title: "Parcels", detail: "Two parcels" },
    full: { title: "Parcels", detail: "Two parcels", note: "Since Monday" },
  }
  test.each(Object.entries(faces))("its fallback text stands on the card: %s", (_, face) => {
    const def = read({ version: 1, id: "w", title: "Parcels", face, blocks: [{ type: "text", text }] })
    for (const platform of platforms) {
      const nodes = layoutFace(faceInput(def), context(platform, "l", def.title))
      expect(nodes.some((n) => n.kind === "text" && n.value === text)).toBe(true)
      for (const size of sizes) {
        const c = context(platform, size, def.title)
        expect(problems(layoutFace(faceInput(def), c), c, false)).toEqual([])
      }
    }
  })
})

const widget = (face: Dict, blocks: Dict[]) => read({ version: 1, id: "w", title: "Notes", face, blocks })
const drawn = (def: WidgetDefinition, c: FaceContext): FaceNode[] => {
  const flat = (nodes: readonly FaceNode[]): FaceNode[] =>
    nodes.flatMap((n) => (n.kind === "scroll" ? [n, ...flat(n.nodes)] : [n]))
  return flat(layoutFace(faceInput(def), c))
}
const everywhere = (check: (platform: FacePlatform, size: FaceSize) => void) => {
  for (const platform of platforms) for (const size of sizes) check(platform, size)
}

describe("what the owner must be able to see", () => {
  const prompt = { type: "prompt", label: "New note", button: "Save", to: "Your notes", via: "notes", action: "a" }
  test("the skill that gets a prompt's text is never cut away by a long name", () => {
    const def = widget({}, [{ ...prompt, to: "Your own private notes on this very phone and nobody else at all" }])
    everywhere((platform, size) => {
      const line = drawn(def, context(platform, size, def.title)).find(
        (n) => n.kind === "text" && n.value.startsWith("Goes to"),
      )
      if (line?.kind !== "text") throw new Error(`${platform} ${size}: nobody named`)
      expect(line.value).toBe("Goes to notes")
      expect(countLines(line.value, line.type, line.w)).toBe(1)
    })
  })

  test("after a text was sent another one can be written", () => {
    const def = widget({}, [prompt])
    everywhere((platform, size) => {
      const sent = withValue(context(platform, size, def.title), "blocks.0", { sent: true })
      const nodes = drawn(def, sent)
      expect(nodes.some((n) => n.kind === "input")).toBe(false)
      const again = nodes.find((n) => n.kind === "tap" && n.target.kind === "open")
      if (again?.kind !== "tap" || again.target.kind !== "open") throw new Error(`${platform} ${size}: stuck`)
      expect(drawn(def, { ...sent, open: new Set([again.target.key]) }).some((n) => n.kind === "input")).toBe(true)
    })
  })

  test("a block that was open says it is opening only while the host asks for the secret", () => {
    const def = widget({ title: "Parcel" }, [{ type: "reveal", label: "Code", button: "Show", shape: "text" }])
    everywhere((platform, size) => {
      const open = { ...context(platform, size, def.title), open: new Set(["blocks.0"]) }
      const words = (c: FaceContext) => drawn(def, c).flatMap((n) => (n.kind === "text" ? [n.value] : []))
      expect(words(open)).toContain("Show")
      expect(words(open)).not.toContain("Opening")
      expect(words(withValue(open, "blocks.0", { opening: true }))).toContain("Opening")
      expect(words(withValue(open, "blocks.0", { failed: true }))).toContain("Try again")
    })
  })

  test("in the large size a long first block leaves room for the others", () => {
    const items = Array.from({ length: 12 }, (_, i) => ({ id: `i${i}`, title: `Item ${i}` }))
    const def = widget({ title: "Shopping" }, [{ type: "check", items, action: "a" }, prompt])
    for (const platform of platforms) {
      const c = context(platform, "l", def.title)
      const nodes = drawn(def, c)
      for (const path of ["blocks.0", "blocks.1"]) expect(nodes.some((n) => n.slot === `block:${path}`)).toBe(true)
      expect(problems(layoutFace(faceInput(def), c), c, false)).toEqual([])
    }
  })

  test("a code is drawn at once only by the code layout", () => {
    const code = { kind: "qr", modules: ["101", "010", "101"], label: "Card" }
    const open = read({ version: 1, id: "w", title: "Card", face: { layout: "code", code }, blocks: [] })
    expect(open.face?.code).toBeDefined()
    const parsed = parseWidget({ version: 1, id: "w", title: "Card", face: { title: "Ticket", code }, blocks: [] })
    if (!parsed.ok) throw new Error("not read")
    expect(parsed.value.face).toEqual({ title: "Ticket" })
    expect(parsed.errors).toEqual([{ path: "face.code", code: "invalid" }])
  })

  test("a button with one narrow letter is still easy to tap", () => {
    const def = widget({ big: "8", buttons: [{ label: "I", action: "a" }] }, [])
    everywhere((platform, size) => {
      const c = context(platform, size, def.title)
      expect(problems(layoutFace(faceInput(def), c), c, false)).toEqual([])
    })
  })

  test("any blocks stand together in the large size", () => {
    const blocks = samples.flatMap(([, raw]) => list(raw.blocks))
    const bad = new Set<string>()
    for (const a of blocks)
      for (const b of blocks) {
        const def = widget({ label: "Today", title: "Two things" }, [a, b, prompt])
        for (const platform of platforms) {
          const c = context(platform, "l", def.title)
          for (const at of problems(layoutFace(faceInput(def), c), c, false))
            bad.add(`${platform} ${String(a.type)} ${String(b.type)}: ${at}`)
        }
      }
    expect([...bad]).toEqual([])
  })
})
