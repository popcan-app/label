import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { clampStep, maxSteps, StepTrack } from "./step-track"

const html = renderToStaticMarkup
const hostile = "<img src=x onerror=alert(1)>\u202eevil\u0000"
const count = (markup: string, needle: string) => markup.split(needle).length - 1

const steps = [
  { id: "a", label: "Ordered" },
  { id: "b", label: "Shipped" },
  { id: "c", label: "Delivered" },
]

describe("clampStep", () => {
  test.each([
    [2, 4, 2],
    [9, 4, 3],
    [-1, 4, 0],
    [1.7, 4, 1],
    [0, 0, -1],
    [Number.NaN, 3, -1],
  ])("step %d of %d is %d", (step, total, expected) => {
    expect(clampStep(step, total)).toBe(expected)
  })
})

describe("StepTrack", () => {
  test("marks the current step and the done ones", () => {
    const markup = html(<StepTrack steps={steps} current={1} label="Delivery" />)
    expect(markup).toContain('aria-label="Delivery"')
    expect(count(markup, 'aria-current="step"')).toBe(1)
    expect(count(markup, "data-done")).toBe(1)
    expect(markup).toContain(", done")
  })

  test("complete marks the current step done", () => {
    const markup = html(<StepTrack steps={steps} current={2} complete />)
    expect(count(markup, "data-done")).toBe(3)
    expect(markup).not.toContain("animate-live-pulse")
  })

  test("clamps hostile indexes and renders nothing without steps", () => {
    expect(count(html(<StepTrack steps={steps} current={99} />), "data-done")).toBe(2)
    expect(count(html(<StepTrack steps={steps} current={-5} />), "data-done")).toBe(0)
    expect(count(html(<StepTrack steps={steps} current={Number.NaN} />), 'aria-current="step"')).toBe(0)
    expect(html(<StepTrack steps={[]} current={0} />)).toBe("")
  })

  test("caps the number of steps", () => {
    const many = Array.from({ length: maxSteps + 10 }, (_, index) => ({ id: String(index), label: `S${index}` }))
    expect(count(html(<StepTrack steps={many} current={0} />), 'data-slot="step-track-step"')).toBe(maxSteps)
  })

  test("dots keep only the current label in the foreground", () => {
    const markup = html(<StepTrack steps={steps} current={1} variant="dots" />)
    expect(count(markup, "text-foreground")).toBe(1)
    expect(count(markup, "text-muted-foreground")).toBe(2)
  })

  test("renders hostile labels as text", () => {
    const markup = html(<StepTrack steps={[{ id: "x", label: hostile }]} current={0} variant="dots" />)
    expect(markup).not.toContain("<img")
  })
})
