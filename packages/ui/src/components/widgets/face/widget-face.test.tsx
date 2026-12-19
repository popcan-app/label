import { describe, expect, test } from "bun:test"
import { sampleFaces, sampleWidgetNow, type SampleFaceName } from "@popcan/storybook-kit"
import { renderToStaticMarkup } from "react-dom/server"
import { parseWidget, widgetFaceEntryAt } from "../parse"
import type { WidgetDefinition } from "../schema"
import { WidgetView } from "../widget-view"
import { facePlatforms, sizeOf } from "./context"
import { faceBlockTypes, type WidgetFaceBlock } from "./schema"
import { nextFaceValue, remaining } from "./values"
import { WidgetFace } from "./widget-face"

function read(input: unknown): WidgetDefinition {
  const parsed = parseWidget(input)
  if (!parsed.ok) throw new Error("not read")
  return parsed.value
}

const names = Object.keys(sampleFaces) as SampleFaceName[]
const html = (name: SampleFaceName, more: object = {}) =>
  renderToStaticMarkup(<WidgetFace widget={read(sampleFaces[name])} now={sampleWidgetNow} {...more} />)

describe("WidgetFace", () => {
  test.each(names)("%s renders in every size without a browser", (name) => {
    for (const size of ["s", "m", "l", "w"] as const)
      for (const platform of ["web", "iphone", "android"] as const) {
        const out = html(name, { size, platform })
        expect(out).toContain('data-slot="widget-face"')
        expect(out).not.toMatch(/NaN|undefined|\[object/)
      }
  })

  test("colours come from tokens: the palette by name, the owner's own as variables", () => {
    expect(html("spent")).toContain('data-widget-palette="green"')
    expect(html("scores")).toMatch(/--wf-base:/)
    expect(html("spent")).not.toMatch(/(?:background|color|fill="|stroke=")(?::)?#[0-9a-f]{3}/i)
  })

  test("a drawing and a Material icon draw on the 256 grid in palette roles only", () => {
    for (const name of ["plant", "scanned"] as const)
      for (const size of ["s", "m", "l"] as const) {
        const out = html(name, { size })
        expect(out).toContain('viewBox="0 0 256 256"')
        expect(out).not.toMatch(/(?:fill|stroke)="(?!none|var\(--wf-)/)
      }
    expect(html("plant")).toContain('aria-label="A basil plant in a pot"')
  })

  test("a map always carries its attribution", () => {
    for (const size of ["s", "m", "l"] as const)
      for (const platform of ["web", "iphone", "android"] as const)
        expect(html("ride", { size, platform })).toContain("© OpenStreetMap")
    expect(html("ride", { labels: { mapCredit: "© OpenStreetMap" } })).toContain('data-slot="widget-face-credit"')
  })

  test("a reveal block keeps no secret before the tap, even when the host already holds one", () => {
    const out = html("locker", { size: "l", values: { "blocks.0": { secret: { text: "SECRET-4711" } } } })
    expect(out).not.toContain("SECRET-4711")
    expect(out).toContain("Show code")
  })

  test("a prompt says who gets the text in every size", () => {
    for (const size of ["s", "m", "l"] as const) {
      const out = html("askAgent", { size })
      expect(out).toContain("Goes to Popcan")
      expect(out).not.toContain('type="password"')
    }
  })

  test("the photo lies under the blurred copy of itself, at the same place", () => {
    const out = html("ridePhoto", { size: "l" })
    expect(out).toContain('data-slot="widget-face-glass"')
    expect(out.match(/<img/g)?.length).toBe(2)
    expect(out).toContain("--wf-g-tint")
  })

  test("a paged host gets no scroll areas", () => {
    expect(html("news", { size: "l" })).toContain('data-slot="widget-face-scroll"')
    const paged = html("news", { size: "l", paged: true })
    expect(paged).not.toContain('data-slot="widget-face-scroll"')
    expect(paged).toContain("Next page")
  })

  test("WidgetView hands a definition with a face to it and keeps the rest as it was", () => {
    const widget = read(sampleFaces.water)
    expect(renderToStaticMarkup(<WidgetView widget={widget} />)).toContain('data-slot="widget-face"')
    const { face: _face, ...plain } = widget
    const classic = renderToStaticMarkup(<WidgetView widget={plain} />)
    expect(classic).toContain('data-slot="widget-card"')
  })

  test("without a face an interactive block shows its fallback", () => {
    const widget = read({
      version: 1,
      id: "w",
      title: "Water",
      blocks: [{ type: "counter", label: "Glasses", value: 4, action: "drink", fallback: "4 glasses" }],
    })
    expect(renderToStaticMarkup(<WidgetView widget={widget} />)).toContain("4 glasses")
  })

  test("the menu, the footer and native props stay", () => {
    const out = html("water", {
      menu: <button type="button">Menu</button>,
      footer: "Broken",
      "aria-label": "Water by Popcan",
    })
    expect(out).toContain(">Menu<")
    expect(out).toContain("Broken")
    expect(out).toContain('aria-label="Water by Popcan"')
  })
})

test("the paths of taps lead back to their buttons and rows", () => {
  const widget = read(sampleFaces.spent)
  expect(widgetFaceEntryAt(widget, "face.buttons.0")?.action).toBe("add")
  expect(widgetFaceEntryAt(widget, "face.rows.1")).toMatchObject({ title: "Transport" })
  for (const path of [
    "face.buttons.9",
    "face.x.buttons.0",
    "face.s.rows.0",
    "blocks.0",
    "face.buttons.-1",
    "face.__proto__.0",
  ])
    expect(widgetFaceEntryAt(widget, path)).toBeUndefined()
})

test("the shape of the frame decides the layout", () => {
  expect(sizeOf("s", 168, 168)).toBe("s")
  expect(sizeOf("s", 340, 168)).toBe("m")
  expect(sizeOf("l", 340, 168)).toBe("m")
  expect(sizeOf("w", 700, 168)).toBe("m")
  expect(sizeOf("m", 158, 168)).toBe("s")
  for (const { s, m, l } of Object.values(facePlatforms)) {
    expect(sizeOf("s", s[0], s[1])).toBe("s")
    expect(sizeOf("m", m[0], m[1])).toBe("m")
    expect(sizeOf("l", l[0], l[1])).toBe("l")
  }
})

describe("values after a tap", () => {
  const counter: WidgetFaceBlock = { type: "counter", label: "Glasses", value: 4, action: "a" }
  test("a counter counts and takes back the last step once", () => {
    const one = nextFaceValue(counter, undefined, { kind: "count", delta: 1 })
    expect(one).toEqual({ count: 5, last: 1 })
    expect(nextFaceValue(counter, one, { kind: "count", delta: -1, undo: true })).toEqual({ count: 4, last: 0 })
    expect(nextFaceValue({ ...counter, value: 0.1 }, undefined, { kind: "count", delta: 0.2 }).count).toBe(0.3)
  })
  test("checks, choices and prompts keep their own state", () => {
    const check: WidgetFaceBlock = { type: "check", items: [], action: "a" }
    const a = nextFaceValue(check, undefined, { kind: "check", id: "a", done: true })
    expect(nextFaceValue(check, a, { kind: "check", id: "b", done: false })).toEqual({ done: { a: true, b: false } })
    const choice: WidgetFaceBlock = { type: "choice", label: "Seat", options: [], action: "a" }
    expect(nextFaceValue(choice, undefined, { kind: "choice", id: "w" })).toEqual({ chosen: "w" })
    expect(nextFaceValue(choice, undefined, { kind: "count", delta: 1 })).toEqual({})
  })
  test("a timer never goes below zero and waits for a clock", () => {
    expect(remaining({ type: "timer", label: "T", ends: 5000 }, 1000)).toBe(4)
    expect(remaining({ type: "timer", label: "T", ends: 5000 }, 9000)).toBe(0)
    expect(remaining({ type: "timer", label: "T", starts: 5000 }, 1000)).toBe(0)
    expect(remaining({ type: "timer", label: "T", ends: 5000 }, undefined)).toBeUndefined()
  })
})

describe("parsing", () => {
  const base = { version: 1, id: "w", title: "Water" }
  test("an unknown block becomes its fallback text, the rest stays", () => {
    const parsed = parseWidget({
      ...base,
      blocks: [{ type: "hologram", fallback: "Three parcels" }, { type: "hologram" }, { type: "text", text: "Hi" }],
    })
    if (!parsed.ok) throw new Error("not read")
    expect(parsed.value.blocks).toEqual([
      { type: "text", text: "Three parcels" },
      { type: "text", text: "Hi" },
    ])
  })
  test("checks, counters and choices work without an action, a broken one still drops the block", () => {
    const item = { id: "milk", title: "Milk" }
    const options = [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ]
    const widget = read({
      ...base,
      face: {},
      blocks: [
        { type: "check", id: "food", items: [item] },
        { type: "counter", label: "Cups", value: 3, undo: 2 },
        { type: "choice", label: "Seat", options },
        { type: "choice", label: "Seat", options, action: 4 },
      ],
    })
    expect(widget.blocks).toEqual([
      { type: "check", items: [item], id: "food" },
      { type: "counter", label: "Cups", value: 3, undo: 2 },
      { type: "choice", label: "Seat", options },
    ])
    const out = renderToStaticMarkup(<WidgetFace widget={{ ...widget, blocks: widget.blocks.slice(1, 2) }} />)
    expect(out).toContain('aria-label="Undo"')
    expect(out).not.toContain('aria-label="Undo" aria-disabled')
    const spent = renderToStaticMarkup(
      <WidgetFace widget={{ ...widget, blocks: widget.blocks.slice(1, 2) }} values={{ "blocks.0": { last: 0 } }} />,
    )
    expect(spent).toContain('aria-label="Undo" aria-disabled')
  })
  test("text that was not accepted is back in its field", () => {
    const prompt = { type: "prompt", label: "Note", button: "Save", to: "Notes", action: "notes#add" }
    const widget = read({ ...base, face: {}, blocks: [prompt] })
    const out = renderToStaticMarkup(<WidgetFace widget={widget} values={{ "blocks.0": { text: "Buy stamps" } }} />)
    expect(out).toContain('value="Buy stamps"')
    const [block] = widget.blocks
    if (block?.type !== "prompt") throw new Error("no prompt")
    expect(nextFaceValue(block, { text: "Buy stamps" }, { kind: "prompt", text: "x" })).toEqual({ sent: true })
  })
  test("a broken picture leaves the words", () => {
    const parsed = parseWidget({
      ...base,
      face: { title: "Hi", palette: "nope", picture: { kind: "figure", figure: "bars", label: "x" }, s: 4 },
      blocks: [],
    })
    if (!parsed.ok) throw new Error("not read")
    expect(parsed.value.face).toEqual({ title: "Hi" })
    expect(parsed.errors.map((e) => e.path)).toContain("face.picture.values")
  })
  test("a secret sent by mistake inside a reveal never reaches the tree", () => {
    const parsed = parseWidget({
      ...base,
      face: {},
      blocks: [{ type: "reveal", label: "Code", button: "Show", shape: "text", text: "SECRET", code: { x: "SECRET" } }],
    })
    expect(JSON.stringify(parsed)).not.toContain("SECRET")
  })
  test("hostile input never throws", () => {
    const junk: unknown[] = [
      null,
      1,
      "x",
      [],
      {},
      Number.NaN,
      -1,
      1e300,
      { kind: "map" },
      [[[]]],
      "javascript:alert(1)",
      { __proto__: { a: 1 } },
    ]
    const keys = ["layout", "palette", "color", "picture", "rows", "buttons", "code", "s", "m", "l", "big", "title"]
    for (const key of keys)
      for (const value of junk) {
        const parsed = parseWidget({
          ...base,
          face: { [key]: value },
          blocks: faceBlockTypes.map((type) => ({
            type,
            label: "L",
            items: value,
            options: value,
            parts: value,
            grid: value,
            value,
            ends: value,
            at: value,
            button: "B",
            to: "T",
            action: "a",
            shape: "text",
          })),
        })
        if (!parsed.ok) throw new Error("not read")
        for (const size of ["s", "m", "l"] as const)
          expect(renderToStaticMarkup(<WidgetFace widget={parsed.value} size={size} />)).not.toMatch(
            /NaN|(?:src|href)="javascript:/,
          )
      }
  })
})
