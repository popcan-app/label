import { describe, expect, test } from "bun:test"
import { CAN_FONTS } from "@popcan/can"
import { createFontsStore } from "./fonts"

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

describe("fonts store", () => {
  test("loads every can font once and notifies when done", async () => {
    const asked: string[] = []
    const store = createFontsStore(() => ({ load: async (f) => asked.push(f) }))
    let notified = 0
    const off = store.subscribe(() => notified++)
    store.subscribe(() => {})
    expect(store.ready()).toBe(false)
    await settle()
    expect(asked).toEqual([...CAN_FONTS])
    expect(store.ready()).toBe(true)
    expect(notified).toBe(1)
    off()
  })

  test("a failing face still ends loading", async () => {
    const store = createFontsStore(() => ({
      load: (f) => (f.includes("Inter") ? Promise.reject(new Error("no font")) : Promise.resolve()),
    }))
    let notified = 0
    store.subscribe(() => notified++)
    await settle()
    expect(store.ready()).toBe(true)
    expect(notified).toBe(1)
  })

  test("without a font API it never claims to be ready", () => {
    const store = createFontsStore(() => null)
    store.subscribe(() => {})
    expect(store.ready()).toBe(false)
  })
})
