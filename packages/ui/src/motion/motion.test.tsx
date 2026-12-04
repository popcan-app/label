import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AutoHeight, measuredHeight } from "./auto-height"
import { Collapse } from "./collapse"
import { Crossfade } from "./crossfade"
import { Indicator, IndicatorGroup } from "./indicator"
import { Pop, popStart } from "./pop"
import { Presence } from "./presence"
import { Tick } from "./tick"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>‮evil"

describe("Presence", () => {
  test("renders when shown without animating on first paint", () => {
    const markup = html(<Presence show>hello</Presence>)
    expect(markup).toContain('data-slot="presence"')
    expect(markup).toContain("hello")
    expect(markup).not.toContain("opacity:0")
  })

  test("renders nothing when hidden", () => {
    expect(html(<Presence show={false}>hello</Presence>)).toBe("")
  })

  test("escapes hostile text", () => {
    expect(html(<Presence show>{hostile}</Presence>)).not.toContain("<img")
  })
})

describe("Collapse", () => {
  test("open content is visible and not hidden from assistive tech", () => {
    const markup = html(<Collapse open>body</Collapse>)
    expect(markup).toContain('data-slot="collapse"')
    expect(markup).toContain('data-state="open"')
    expect(markup).not.toContain("aria-hidden")
    expect(markup).not.toContain("inert")
  })

  test("closed content unmounts by default", () => {
    expect(html(<Collapse open={false}>body</Collapse>)).toBe("")
  })

  test("closed content can stay mounted, hidden and inert", () => {
    const markup = html(
      <Collapse open={false} keepMounted>
        body
      </Collapse>,
    )
    expect(markup).toContain('data-state="closed"')
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain("inert")
    expect(markup).toMatch(/height:0(px)?/)
    expect(markup).toContain("body")
  })
})

describe("AutoHeight", () => {
  test("starts at auto height and wraps its content", () => {
    const markup = html(<AutoHeight className="rounded-md">{hostile}</AutoHeight>)
    expect(markup).toContain('data-slot="auto-height"')
    expect(markup).toContain('data-slot="auto-height-content"')
    expect(markup).toContain("height:auto")
    expect(markup).toContain("rounded-md")
    expect(markup).not.toContain("<img")
  })

  test.each([
    [undefined, null],
    [{}, null],
    [{ borderBoxSize: [] }, null],
    [{ borderBoxSize: [{ blockSize: Number.NaN }] }, null],
    [{ borderBoxSize: [{ blockSize: -4 }] }, null],
    [{ borderBoxSize: [{ blockSize: 120 }] }, 120],
  ])("measuredHeight %p", (entry, expected) => {
    expect(measuredHeight(entry)).toBe(expected)
  })
})

describe("Crossfade", () => {
  test("renders the current child once, stacked in one grid cell", () => {
    const markup = html(<Crossfade swapKey="a">first</Crossfade>)
    expect(markup).toContain('data-slot="crossfade"')
    expect(markup.match(/data-slot="crossfade-item"/g)?.length).toBe(1)
    expect(markup).toContain('data-state="active"')
    expect(markup).toContain("col-start-1 row-start-1")
    expect(markup).not.toContain("opacity:0")
  })
})

describe("Tick", () => {
  test("shows the formatted value with tabular figures and an accessible copy", () => {
    const markup = html(<Tick value={1234.5} decimals={1} group="," />)
    expect(markup).toContain('data-slot="tick"')
    expect(markup).toContain("tabular-nums")
    expect(markup).toContain('<span aria-hidden="true" data-slot="tick-display">1,234.5</span>')
    expect(markup).toContain('<span class="sr-only">1,234.5</span>')
  })

  test("uses a custom formatter and escapes its output", () => {
    const markup = html(<Tick value={3} format={(value) => `${value} <b>items</b>`} />)
    expect(markup).toContain("3 &lt;b&gt;items&lt;/b&gt;")
    expect(markup).not.toContain("<b>")
  })

  test("shows a dash for values that are not numbers", () => {
    expect(html(<Tick value={Number.NaN} />)).toContain('<span class="sr-only">—</span>')
  })
})

describe("Pop", () => {
  test("renders at rest", () => {
    const markup = html(<Pop popKey={1}>3</Pop>)
    expect(markup).toContain('data-slot="pop"')
    expect(markup).toContain("3")
    expect(markup).not.toMatch(/scale\(0/)
  })

  test.each([
    [undefined, 0.85],
    [Number.NaN, 0.85],
    [0.1, 0.5],
    [9, 1.2],
    [0.9, 0.9],
  ])("popStart %p", (from, expected) => {
    expect(popStart(from)).toBe(expected)
  })
})

describe("Indicator", () => {
  test("renders a decorative highlight only when active", () => {
    const markup = html(
      <IndicatorGroup>
        <button type="button" className="relative">
          <Indicator active />
          One
        </button>
        <button type="button" className="relative">
          <Indicator active={false} />
          Two
        </button>
      </IndicatorGroup>,
    )
    expect(markup.match(/data-slot="indicator"/g)?.length).toBe(1)
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain("bg-selected")
  })
})

describe("hostile content", () => {
  test("is rendered as text by every wrapper", () => {
    const markups = [
      html(<Collapse open>{hostile}</Collapse>),
      html(<Crossfade swapKey="hostile">{hostile}</Crossfade>),
      html(<Pop popKey="hostile">{hostile}</Pop>),
      html(<Tick value={1000} group="<img" />),
    ]
    for (const markup of markups) {
      expect(markup).not.toContain("<img")
      expect(markup).toContain("&lt;img")
    }
  })
})
