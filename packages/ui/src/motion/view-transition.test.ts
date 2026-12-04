import { describe, expect, test } from "bun:test"
import { prefersReducedMotion, viewTransition, type ViewTransitionHost } from "./view-transition"

function fakeHost(log: string[]): ViewTransitionHost {
  return {
    startViewTransition(update) {
      log.push("start")
      const done = Promise.resolve().then(update)
      return { updateCallbackDone: done, ready: done, finished: done }
    },
  }
}

const failing = () => Promise.reject(new Error("boom"))

async function messageOf(promise: Promise<void>): Promise<string> {
  try {
    await promise
    return "resolved"
  } catch (error) {
    return error instanceof Error ? error.message : "unknown"
  }
}

const quiet = { matchMedia: () => ({ matches: false }) }
const reduce = { matchMedia: (query: string) => ({ matches: query === "(prefers-reduced-motion: reduce)" }) }

describe("viewTransition", () => {
  test("uses startViewTransition when available", async () => {
    const log: string[] = []
    await viewTransition(() => void log.push("update"), { host: fakeHost(log), media: quiet })
    expect(log).toEqual(["start", "update"])
  })

  test("calls the update directly when the host has no view transitions", async () => {
    const log: string[] = []
    await viewTransition(() => void log.push("update"), { host: {}, media: quiet })
    expect(log).toEqual(["update"])
  })

  test("skips the transition under reduced motion", async () => {
    const log: string[] = []
    await viewTransition(() => void log.push("update"), { host: fakeHost(log), media: reduce })
    expect(log).toEqual(["update"])
    await viewTransition(() => void log.push("again"), { host: fakeHost(log), media: quiet, reducedMotion: true })
    expect(log).toEqual(["update", "again"])
  })

  test("falls back when starting throws", async () => {
    const log: string[] = []
    const host: ViewTransitionHost = {
      startViewTransition() {
        throw new Error("busy")
      },
    }
    await viewTransition(() => void log.push("update"), { host, media: quiet })
    expect(log).toEqual(["update"])
  })

  test("propagates a failing update", async () => {
    expect(await messageOf(viewTransition(failing, { host: fakeHost([]), media: quiet }))).toBe("boom")
    expect(await messageOf(viewTransition(failing, { host: {}, media: quiet }))).toBe("boom")
  })

  test("works without a document", async () => {
    let called = 0
    await viewTransition(() => {
      called += 1
    })
    expect(called).toBe(1)
  })
})

describe("prefersReducedMotion", () => {
  test.each([
    [undefined, false],
    [{}, false],
    [quiet, false],
    [reduce, true],
  ])("%p", (media, expected) => {
    expect(prefersReducedMotion(media)).toBe(expected)
  })
})
