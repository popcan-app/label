import { describe, expect, test } from "bun:test"
import { nextTile, type GridKey, type TileRect } from "./grid-nav"
import {
  canMove,
  capSections,
  findApp,
  moveApp,
  positionOf,
  setAppHidden,
  visibleSections,
  type LauncherSection,
} from "./launcher-order"
import { launcherGridLabels } from "./launcher-grid"
import { tileActions } from "./tile-actions"
import { appColor, appColors, appInitial, appInk, appTone, appTones, hashName, isPaint, paintInk } from "./tint"

const hex = (digits: string) => `#${digits}`

describe("tint", () => {
  test("a paint is exactly six hex digits after a hash", () => {
    expect(isPaint(hex("1B5E20"))).toBe(true)
    for (const bad of [
      undefined,
      "",
      "1b5e20",
      hex("1b5e2"),
      hex("1b5e200"),
      "red",
      hex("1b5e2g"),
      `${hex("1b5e20")};x`,
    ]) {
      expect(isPaint(bad)).toBe(false)
    }
  })

  test("paint ink is light unless dark ink reads half again better", () => {
    expect(paintInk(hex("000000"))).toBe("light")
    expect(paintInk(hex("ffffff"))).toBe("dark")
    expect(paintInk(hex("1b5e20"))).toBe("light")
    expect(paintInk(hex("ffeb3b"))).toBe("dark")
    expect(paintInk(hex("e53935"))).toBe("light")
    expect(paintInk("nope")).toBe("light")
  })

  test("hash is stable and unsigned", () => {
    expect(hashName("Parcelo")).toBe(hashName("Parcelo"))
    expect(hashName("")).toBe(0x811c9dc5)
    expect(hashName("Parcelo")).toBeGreaterThanOrEqual(0)
  })

  test("tone ignores case and surrounding space and is always a known tone", () => {
    expect(appTone("  Parcelo ")).toBe(appTone("parcelo"))
    for (const name of ["", "a", "‮", "<script>", "x".repeat(100_000), "😀"]) {
      expect(appTones).toContain(appTone(name))
    }
  })

  test("hash only reads a bounded prefix", () => {
    const prefix = "y".repeat(256)
    expect(hashName(`${prefix}tail-one`)).toBe(hashName(`${prefix}tail-two`))
  })

  test("colour ignores case and space, is always known and only amber and yellow take dark ink", () => {
    expect(appColor("  Parcelo ")).toBe(appColor("parcelo"))
    for (const name of ["", "‮", "<script>", "x".repeat(100_000), "😀"]) {
      expect(appColors).toContain(appColor(name))
    }
    expect(appColors.filter((c) => appInk(c) === "dark")).toEqual(["amber", "yellow"])
    const spread = new Set(
      ["Greenleaf", "Parcelo", "Bankly", "Chatter", "Notes", "Files", "Maps", "Mail"].map(appColor),
    )
    expect(spread.size).toBeGreaterThan(4)
  })

  test("names spread over several tones", () => {
    const tones = new Set(["Greenleaf", "Parcelo", "Bankly", "Chatter", "Notes", "Files", "Maps", "Mail"].map(appTone))
    expect(tones.size).toBeGreaterThan(3)
  })

  test.each([
    ["Parcelo", "P"],
    ["élan", "É"],
    ["  notes", "N"],
    ["‮​evil", "E"],
    ["\u0000\u0007bell", "B"],
    ["😀 smile", "😀"],
    ["<img>", "<"],
    ["", "?"],
    ["​​", "?"],
    ["الملاحظات", "ا"],
    ["\u0301\u20dd\ufe20accent", "A"],
  ])("initial of %p is %p", (name, initial) => {
    expect(appInitial(name)).toBe(initial)
  })

  test("initial gives up after a bounded scan", () => {
    expect(appInitial(`${"​".repeat(1000)}x`, "-")).toBe("-")
  })
})

const cell = (col: number, row: number): TileRect => ({ x: col * 100, y: row * 100, width: 90, height: 90 })

describe("nextTile", () => {
  const grid = [cell(0, 0), cell(1, 0), cell(2, 0), cell(0, 1), cell(1, 1)]
  test.each<[number, GridKey, number]>([
    [0, "ArrowRight", 1],
    [2, "ArrowRight", 2],
    [1, "ArrowLeft", 0],
    [0, "ArrowLeft", 0],
    [1, "ArrowDown", 4],
    [2, "ArrowDown", 4],
    [4, "ArrowUp", 1],
    [0, "ArrowUp", 0],
    [3, "ArrowDown", 3],
    [3, "Home", 0],
    [0, "End", 4],
  ])("from %p with %p goes to %p", (from, key, to) => {
    expect(nextTile(grid, from, key)).toBe(to)
  })

  test("crosses sections with a different number of columns", () => {
    const sections = [cell(0, 0), cell(1, 0), cell(2, 0), { x: 50, y: 260, width: 90, height: 90 }]
    expect(nextTile(sections, 2, "ArrowDown")).toBe(3)
    expect(nextTile(sections, 3, "ArrowUp")).toBe(0)
  })

  test("right-to-left layouts move by what is on screen", () => {
    const rtl = [cell(2, 0), cell(1, 0), cell(0, 0)]
    expect(nextTile(rtl, 0, "ArrowLeft")).toBe(1)
    expect(nextTile(rtl, 0, "ArrowRight")).toBe(0)
  })

  test("tiles of slightly different heights stay in one row", () => {
    const rects = [cell(0, 0), { x: 100, y: 0, width: 90, height: 110 }]
    expect(nextTile(rects, 0, "ArrowRight")).toBe(1)
    expect(nextTile(rects, 0, "ArrowDown")).toBe(0)
  })

  test("empty and out of range input", () => {
    expect(nextTile([], 0, "ArrowRight")).toBe(-1)
    expect(nextTile(grid, 99, "ArrowRight")).toBe(-1)
    expect(nextTile(grid, -1, "ArrowDown")).toBe(-1)
  })
})

const ids = (sections: readonly LauncherSection[]) => sections.map((s) => s.apps.map((a) => a.id).join(","))

const layout: LauncherSection[] = [
  {
    id: "a",
    title: "A",
    apps: [
      { id: "1", name: "One" },
      { id: "2", name: "Two" },
    ],
  },
  { id: "b", title: "B", apps: [{ id: "3", name: "Three" }] },
  { id: "c", apps: [] },
]

describe("launcher order", () => {
  test("findApp and positionOf", () => {
    expect(findApp(layout, "3")).toEqual({ section: 1, index: 0 })
    expect(findApp(layout, "nope")).toBeNull()
    expect(positionOf(layout, "2")).toMatchObject({ position: 2, total: 2 })
    expect(positionOf(layout, "nope")).toBeNull()
  })

  test.each<[string, "up" | "down", string[]]>([
    ["2", "up", ["2,1", "3", ""]],
    ["1", "down", ["2,1", "3", ""]],
    ["2", "down", ["1", "2,3", ""]],
    ["3", "up", ["1,2,3", "", ""]],
    ["3", "down", ["1,2", "", "3"]],
  ])("moving %p %p", (id, direction, expected) => {
    expect(ids(moveApp(layout, id, direction))).toEqual(expected)
  })

  test("edges and unknown ids return the same value", () => {
    expect(moveApp(layout, "1", "up")).toBe(layout)
    expect(moveApp(layout, "nope", "down")).toBe(layout)
    const last: LauncherSection[] = [{ id: "x", apps: [{ id: "9", name: "Nine" }] }]
    expect(moveApp(last, "9", "down")).toBe(last)
  })

  test("moving never mutates the input", () => {
    const before = JSON.stringify(layout)
    moveApp(layout, "2", "down")
    setAppHidden(layout, "1", true)
    expect(JSON.stringify(layout)).toBe(before)
  })

  test("canMove follows section boundaries", () => {
    expect(canMove(layout, "1")).toEqual({ up: false, down: true })
    expect(canMove(layout, "3")).toEqual({ up: true, down: true })
    expect(canMove([{ id: "x", apps: [{ id: "9", name: "Nine" }] }], "9")).toEqual({ up: false, down: false })
    expect(canMove(layout, "nope")).toEqual({ up: false, down: false })
  })

  test("setAppHidden toggles and is a no-op when unchanged", () => {
    const hidden = setAppHidden(layout, "2", true)
    expect(hidden[0]?.apps[1]?.hidden).toBe(true)
    expect(setAppHidden(hidden, "2", true)).toBe(hidden)
    expect(setAppHidden(layout, "nope", true)).toBe(layout)
  })

  test("visibleSections drops hidden apps and empty sections and caps tiles", () => {
    const withHidden = setAppHidden(layout, "1", true)
    expect(ids(visibleSections(withHidden, 100).sections)).toEqual(["2", "3"])
    const capped = visibleSections(layout, 2)
    expect(ids(capped.sections)).toEqual(["1,2"])
    expect(capped.hidden).toBe(1)
  })

  test.each([
    [Number.NaN, 0],
    [-5, 0],
    [1.9, 1],
    [Number.POSITIVE_INFINITY, 3],
  ])("visibleSections cap %p keeps %p", (cap, kept) => {
    const result = visibleSections(layout, cap)
    expect(result.sections.flatMap((s) => s.apps).length).toBe(kept)
    expect(result.hidden).toBe(3 - kept)
  })

  test("capSections keeps empty sections and hidden apps", () => {
    const result = capSections(setAppHidden(layout, "1", true), 1)
    expect(ids(result.sections)).toEqual(["1", "", ""])
    expect(result.hidden).toBe(2)
    expect(capSections(layout, 10).sections[0]).toBe(layout[0])
  })
})

const noop = () => {}

describe("tileActions", () => {
  test("lists only handled actions with the right states", () => {
    const actions = tileActions(
      { id: "x", name: "X", system: true },
      { onOpen: noop, onStop: noop, onUninstall: noop, onBlockedChange: noop },
      launcherGridLabels,
    )
    expect(actions.map((a) => a.id)).toEqual(["open", "stop", "block", "uninstall"])
    expect(actions.find((a) => a.id === "stop")?.disabled).toBe(true)
    expect(actions.find((a) => a.id === "uninstall")).toMatchObject({ disabled: true, danger: true })
    expect(actions.find((a) => a.id === "block")?.separatorBefore).toBe(true)
  })

  test("blocked apps offer unblock and pass the new state", () => {
    const calls: boolean[] = []
    const [block] = tileActions(
      { id: "x", name: "X", blocked: true },
      { onBlockedChange: (_, blocked) => calls.push(blocked) },
      launcherGridLabels,
    )
    expect(block?.label).toBe("Unblock")
    expect(block?.separatorBefore).toBe(false)
    block?.run()
    expect(calls).toEqual([false])
  })

  test("no handlers, no actions", () => {
    expect(tileActions({ id: "x", name: "X" }, {}, launcherGridLabels)).toEqual([])
  })
})
