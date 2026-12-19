import { click, mount, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, spyOn, test } from "bun:test"
import * as diff from "./diff"
import { DiffView } from "./diff-view"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const changes = () => diff.diffLines("keep\nlet a = 1\n", "keep\nlet a = 2\n").lines
const mode = () => document.querySelector('[data-slot="diff-view"]')?.getAttribute("data-mode")
const option = (name: string) =>
  [...document.querySelectorAll('[data-slot="segmented-control-item"]')].find((item) => item.textContent === name)

describe("DiffView layout switch", () => {
  test("switches on its own when the caller keeps no mode", async () => {
    const onModeChange = mock((next: string) => next)
    mounted = await mount(<DiffView label="Changes" lines={changes()} onModeChange={onModeChange} />)
    expect(mode()).toBe("unified")
    const split = option("Side by side")
    if (!split) throw new Error("no switch")
    await click(split)
    expect(mode()).toBe("split")
    expect(onModeChange).toHaveBeenCalledWith("split")
  })

  test("starts from defaultMode and follows a controlled mode", async () => {
    mounted = await mount(<DiffView label="Changes" lines={changes()} defaultMode="split" />)
    expect(mode()).toBe("split")
    expect(option("Unified")).toBeUndefined()
    await mounted.rerender(<DiffView label="Changes" lines={changes()} mode="unified" onModeChange={() => {}} />)
    expect(mode()).toBe("unified")
    const split = option("Side by side")
    if (!split) throw new Error("no switch")
    await click(split)
    expect(mode()).toBe("unified")
  })
})

describe("DiffView work", () => {
  test("a new array with the same lines does not recompute word marks", async () => {
    const spy = spyOn(diff, "wordMarks")
    try {
      mounted = await mount(<DiffView label="Changes" lines={changes()} />)
      await mounted.rerender(<DiffView label="Changes" lines={changes()} />)
      await mounted.rerender(<DiffView label="Changes" lines={changes()} />)
      expect(spy).toHaveBeenCalledTimes(1)
      await mounted.rerender(<DiffView label="Changes" lines={diff.diffLines("a\n", "b\n").lines} />)
      expect(spy).toHaveBeenCalledTimes(2)
    } finally {
      spy.mockRestore()
    }
  })

  test("lines of an unknown kind are left out in both layouts", async () => {
    const lines = [{ kind: "hunk", text: "@@ -1 +1 @@" }, ...changes()] as unknown as diff.DiffLine[]
    mounted = await mount(<DiffView label="Changes" lines={lines} mode="split" />)
    expect(document.body.textContent).not.toContain("@@")
    expect(document.querySelectorAll('[data-slot="diff-row"]').length).toBe(2)
    await mounted.rerender(<DiffView label="Changes" lines={lines} />)
    expect(document.body.textContent).not.toContain("@@")
    expect(document.querySelectorAll('[data-slot="diff-line"]').length).toBe(3)
  })
})
