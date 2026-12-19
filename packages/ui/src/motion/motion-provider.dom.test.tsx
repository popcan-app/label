import { mount, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, test } from "bun:test"
import { useReducedMotionConfig } from "motion/react"
import { MotionProvider, type ReducedMotion } from "./motion-provider"
import { Tick } from "./tick"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

function Probe() {
  return <output>{String(useReducedMotionConfig() ?? false)}</output>
}

const tick = (mode: ReducedMotion, value: number) => (
  <MotionProvider reducedMotion={mode}>
    <Tick value={value} />
  </MotionProvider>
)

const shown = () => document.querySelector('[data-slot="tick-display"]')?.textContent

describe("MotionProvider", () => {
  test("the app override wins over the system setting", async () => {
    mounted = await mount(
      <MotionProvider reducedMotion="always">
        <Probe />
      </MotionProvider>,
    )
    expect(document.querySelector("output")?.textContent).toBe("true")
    await mounted.rerender(
      <MotionProvider reducedMotion="never">
        <Probe />
      </MotionProvider>,
    )
    expect(document.querySelector("output")?.textContent).toBe("false")
  })

  test("kit motion jumps when the app asks for reduced motion", async () => {
    mounted = await mount(tick("always", 10))
    await mounted.rerender(tick("always", 500))
    expect(shown()).toBe("500")
    await mounted.unmount()
    mounted = await mount(tick("never", 10))
    await mounted.rerender(tick("never", 500))
    expect(shown()).not.toBe("500")
  })
})
