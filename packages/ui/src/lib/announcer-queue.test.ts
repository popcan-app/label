import { describe, expect, test } from "bun:test"
import { createAnnouncerQueue, maxAnnouncementLength } from "./announcer-queue"

function harness(limit?: number) {
  const shown: string[] = []
  const timers: (() => void)[] = []
  const queue = createAnnouncerQueue((text) => shown.push(text), {
    interval: 100,
    limit,
    schedule: (run) => timers.push(run),
    cancel: () => timers.splice(0),
  })
  const tick = () => timers.shift()?.()
  return { queue, shown, tick, timers }
}

describe("createAnnouncerQueue", () => {
  test("shows one message at a time, in order, then clears", () => {
    const { queue, shown, tick } = harness()
    queue.push("Saved")
    queue.push("Uploaded")
    expect(shown).toEqual(["Saved"])
    tick()
    expect(shown).toEqual(["Saved", "Uploaded"])
    tick()
    expect(shown).toEqual(["Saved", "Uploaded", ""])
  })

  test("drops a message equal to the one shown or one waiting", () => {
    const { queue, shown, tick } = harness()
    queue.push("Installing")
    queue.push("Installing")
    queue.push("Done")
    queue.push("Done")
    tick()
    tick()
    expect(shown).toEqual(["Installing", "Done", ""])
  })

  test("the same message speaks again once the region was cleared", () => {
    const { queue, shown, tick } = harness()
    queue.push("Ping")
    tick()
    queue.push("Ping")
    expect(shown).toEqual(["Ping", "", "Ping"])
  })

  test("ignores blank text, folds whitespace and caps the length", () => {
    const { queue, shown } = harness()
    queue.push("   ")
    queue.push(" a \n\t b ")
    expect(shown).toEqual(["a b"])
    queue.clear()
    queue.push("x".repeat(maxAnnouncementLength * 4))
    expect(shown.at(-1)?.length).toBe(maxAnnouncementLength)
  })

  test("keeps only the newest messages when flooded", () => {
    const { queue, shown, tick } = harness(2)
    for (const text of ["a", "b", "c", "d", "e"]) queue.push(text)
    tick()
    tick()
    tick()
    expect(shown).toEqual(["a", "d", "e", ""])
  })

  test("clear empties the region and the queue; dispose stops the timer", () => {
    const { queue, shown, timers } = harness()
    queue.push("a")
    queue.push("b")
    queue.clear()
    expect(shown).toEqual(["a", ""])
    expect(timers).toHaveLength(0)
    queue.push("c")
    queue.dispose()
    expect(timers).toHaveLength(0)
  })
})
