import { describe, expect, test } from "bun:test"
import { fitHeader, type HeaderSizes } from "./page-header-fit"

const sizes: HeaderSizes = {
  width: 1000,
  lead: 0,
  title: 180,
  status: 0,
  tabs: 160,
  picker: 128,
  more: 36,
  gap: 20,
  actionGap: 6,
  actions: [120, 80, 30],
}

describe("fitHeader", () => {
  test("a wide line keeps the tabs and every action", () => {
    expect(fitHeader(sizes)).toEqual({ tabs: true, actions: 3 })
  })

  test("the last actions leave first and the menu button has its own room", () => {
    const all = 180 + 20 + 160 + 20 + 120 + 6 + 80 + 6 + 30
    expect(fitHeader({ ...sizes, width: all })).toEqual({ tabs: true, actions: 3 })
    expect(fitHeader({ ...sizes, width: all - 1 })).toEqual({ tabs: true, actions: 1 })
  })

  test("the tabs fold when they would push out the first action", () => {
    const first = 180 + 20 + 160 + 20 + 120 + 6 + 36
    expect(fitHeader({ ...sizes, width: first })).toEqual({ tabs: true, actions: 1 })
    expect(fitHeader({ ...sizes, width: first - 1 })).toEqual({ tabs: false, actions: 1 })
  })

  test("tabs narrower than their menu never fold, and nothing fits at the very end", () => {
    expect(fitHeader({ ...sizes, tabs: 90, width: 300 })).toEqual({ tabs: true, actions: 0 })
    expect(fitHeader({ ...sizes, width: 200 })).toEqual({ tabs: false, actions: 0 })
  })

  test("a long title and a long status leave room for the first action", () => {
    expect(fitHeader({ ...sizes, title: 5000, status: 5000, tabs: 0 }).actions).toBe(1)
    expect(fitHeader({ ...sizes, title: 5000, tabs: 0 }).actions).toBe(3)
  })

  test("a line that is not laid out hides nothing", () => {
    expect(fitHeader({ ...sizes, width: 0 })).toEqual({ tabs: true, actions: 3 })
    expect(fitHeader({ ...sizes, width: Number.NaN })).toEqual({ tabs: true, actions: 3 })
  })
})
