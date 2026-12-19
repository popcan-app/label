import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AsyncView } from "./async-view"
import { CountBadge, formatCount } from "./count-badge"
import { Empty } from "./empty"
import { LoadError } from "./load-error"
import { Meter, Progress, ratioOf, toneFor } from "./meter"
import { StatusDot } from "./status-dot"
import { Tag } from "./tag"

const html = (node: ReactNode) => renderToStaticMarkup(node)

describe("formatCount", () => {
  test.each([
    [0, 99, null],
    [-4, 99, null],
    [Number.NaN, 99, null],
    [Number.POSITIVE_INFINITY, 99, null],
    [1, 99, "1"],
    [2.9, 99, "2"],
    [99, 99, "99"],
    [100, 99, "99+"],
    [12, 9, "9+"],
  ])("%p with max %p", (count, max, shown) => {
    expect(formatCount(count, max)).toBe(shown)
  })

  test("a zero badge renders nothing", () => {
    expect(html(<CountBadge count={0} label="none" />)).toBe("")
  })

  test("the number is hidden from readers, the label speaks", () => {
    const markup = html(<CountBadge count={150} label="150 unread" />)
    expect(markup).toContain('<span class="sr-only">150 unread</span>')
    expect(markup).toContain('aria-hidden="true">99+<')
  })
})

describe("Meter", () => {
  test.each([
    [50, 100, 0.5],
    [150, 100, 1],
    [-5, 100, 0],
    [5, 0, 0],
    [5, -10, 0],
    [Number.NaN, 100, 0],
    [5, Number.NaN, 0],
  ])("ratio of %p over %p", (value, max, ratio) => {
    expect(ratioOf(value, max)).toBe(ratio)
  })

  test("thresholds pick the tone, danger first", () => {
    const thresholds = { warn: 0.8, danger: 0.95 }
    expect(toneFor(0.5, "primary", thresholds)).toBe("primary")
    expect(toneFor(0.8, "primary", thresholds)).toBe("warn")
    expect(toneFor(0.99, "primary", thresholds)).toBe("danger")
    expect(toneFor(0.99, "agent")).toBe("agent")
  })

  test("reports a clamped value to assistive tech", () => {
    const markup = html(<Meter value={400} max={200} label="Storage" valueText="400 of 200 GB" />)
    expect(markup).toContain('role="meter"')
    expect(markup).toContain('aria-valuenow="200"')
    expect(markup).toContain('aria-valuemax="200"')
    expect(markup).toContain('aria-valuetext="400 of 200 GB"')
  })

  test("an indeterminate progress has no value", () => {
    const markup = html(<Progress value={null} label="Restoring" />)
    expect(markup).toContain('role="progressbar"')
    expect(markup).not.toContain("aria-valuenow")
    expect(markup).toContain('data-state="indeterminate"')
  })
})

describe("StatusDot", () => {
  test("a labelled dot is an image with a name", () => {
    const markup = html(<StatusDot status="error" label="Crashed" />)
    expect(markup).toContain('role="img"')
    expect(markup).toContain('aria-label="Crashed"')
  })

  test("a dot beside its own text is hidden", () => {
    const markup = html(<StatusDot status="ok" label={null} />)
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).not.toContain("role=")
  })
})

const failed = <p>failed</p>
const nothing = <p>nothing</p>

function view(status: "loading" | "error" | "empty" | "ready") {
  return html(
    <AsyncView status={status} error={failed} empty={nothing}>
      <p>content</p>
    </AsyncView>,
  )
}

describe("AsyncView", () => {
  test("shows exactly one branch", () => {
    expect(view("ready")).toContain("content")
    expect(view("ready")).not.toContain("failed")
    expect(view("error")).toContain("failed")
    expect(view("error")).not.toContain("content")
    expect(view("empty")).toContain("nothing")
    expect(view("loading")).toContain('data-slot="skeleton"')
  })

  test("is busy only while loading and announces it", () => {
    expect(view("loading")).toContain('aria-busy="true"')
    expect(view("loading")).toContain(">Loading<")
    expect(view("ready")).not.toContain("aria-busy")
  })
})

describe("LoadError", () => {
  test("follows the banner: body text, a warn ring and a 10px icon tile", () => {
    const markup = renderToStaticMarkup(<LoadError description="The device did not answer." />)
    expect(markup).toContain("text-body")
    expect(markup).toContain("inset-ring-warn/22")
    expect(markup).toContain("rounded-lg-plus")
    expect(markup).toContain('role="alert"')
  })
})

describe("Hostile text", () => {
  const hostile = "<script>alert(1)</script>‮txt.exe"

  test("is escaped everywhere", () => {
    const markup = html(
      <>
        <Tag>{hostile}</Tag>
        <Empty title={hostile} description={hostile} />
        <LoadError title={hostile} description={hostile} onRetry={() => {}} retryLabel={hostile} />
        <StatusDot status="ok" label={hostile} />
        <CountBadge count={3} label={hostile} />
      </>,
    )
    expect(markup).not.toContain("<script>")
    expect(markup).toContain("&lt;script&gt;")
  })

  test("tag text follows its own direction", () => {
    expect(html(<Tag>abc</Tag>)).toContain('dir="auto"')
  })
})
