import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { Can, CAN_DEFAULT_SIZE, CAN_MAX_SIZE, canSize } from "./can"

describe("Can", () => {
  test("renders a labelled image host at its size", () => {
    const html = renderToStaticMarkup(<Can label="Night owl can" colors={{ base: "#2F7BE5" }} size={120} />)
    expect(html).toContain('data-slot="can"')
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="Night owl can"')
    expect(html).toContain("width:120px;height:120px")
  })

  test("escapes a hostile label and class", () => {
    const hostile = '"><img src=x onerror=alert(1)>‮evil'
    const html = renderToStaticMarkup(<Can label={hostile} className={hostile} colors={{ base: "#000000" }} />)
    expect(html).not.toContain("<img")
    expect(html).toContain("&quot;&gt;&lt;img")
  })

  test.each([
    [undefined, CAN_DEFAULT_SIZE],
    [-5, CAN_DEFAULT_SIZE],
    [Number.NaN, CAN_DEFAULT_SIZE],
    [80.4, 80],
    [1e9, CAN_MAX_SIZE],
    [0.3, 1],
    [0, CAN_DEFAULT_SIZE],
    [Number.POSITIVE_INFINITY, CAN_DEFAULT_SIZE],
    ["200", CAN_DEFAULT_SIZE],
  ])("size %p becomes %p", (input, expected) => {
    expect(canSize(input)).toBe(expected)
  })
})
