import { expect, test } from "bun:test"
import { focusIsLost } from "./keep-focus"

test("focus is lost only when nothing but the page has it", () => {
  const body = {} as HTMLElement
  expect(focusIsLost({ activeElement: body, body })).toBe(true)
  expect(focusIsLost({ activeElement: null, body })).toBe(true)
  expect(focusIsLost({ activeElement: {} as Element, body })).toBe(false)
})
