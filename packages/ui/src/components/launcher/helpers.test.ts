import { describe, expect, test } from "bun:test"
import { nextTile, type GridKey, type TileRect } from "./grid-nav"
import { findApp, positionOf, visibleSections, type LauncherSection } from "./launcher-order"
import { launcherGridLabels } from "./launcher-grid"
import { tileActions } from "./tile-actions"
import { appColor, appColors, appInitial, appInk, hashName, isPaint, paintInk } from "./tint"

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

  test("visibleSections drops hidden apps and empty sections and caps tiles", () => {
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
