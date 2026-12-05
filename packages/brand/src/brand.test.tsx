import { describe, expect, test } from "bun:test"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import {
  BRAND_MAX_SIZE,
  brandSize,
  logoMetrics,
  POPCAN_LOGO_DEFAULT_SIZE,
  POPCAN_MARK_DEFAULT_SIZE,
  PopcanLogo,
  PopcanMark,
  PopcanWordmark,
} from "./index"

const rawColour = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab)\(/

const parts = [
  ["PopcanMark", (props: Record<string, unknown>) => renderToStaticMarkup(<PopcanMark {...props} />)],
  ["PopcanWordmark", (props: Record<string, unknown>) => renderToStaticMarkup(<PopcanWordmark {...props} />)],
  ["PopcanLogo", (props: Record<string, unknown>) => renderToStaticMarkup(<PopcanLogo {...props} />)],
] as const

describe.each(parts)("%s", (_, render) => {
  test("is an image named Popcan by default", () => {
    const html = render({})
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="Popcan"')
    expect(html.slice(0, html.indexOf(">"))).not.toContain("aria-hidden")
  })

  test("takes a custom accessible name", () => {
    expect(render({ label: "Popcan home" })).toContain('aria-label="Popcan home"')
  })

  test("is hidden from assistive technology when decorative", () => {
    const html = render({ decorative: true, label: "ignored" })
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain('role="img"')
    expect(html).not.toContain("aria-label")
  })

  test("decorative wins over a role passed in", () => {
    const html = render({ decorative: true, role: "img", "aria-label": "Popcan" })
    expect(html).not.toContain('role="img"')
    expect(html).not.toContain("aria-label")
  })

  test("merges className", () => {
    expect(render({ className: "custom-class" })).toContain("custom-class")
  })

  test("carries no raw colour in its markup", () => {
    for (const props of [{}, { variant: "tile" }, { orientation: "stacked" }, { decorative: true }]) {
      expect(render(props)).not.toMatch(rawColour)
    }
  })

  test("escapes a hostile label and class", () => {
    const hostile = '"><img src=x onerror=alert(1)>‮evil'
    const html = render({ label: hostile, className: hostile })
    expect(html).not.toContain("<img")
    expect(html).toContain("&quot;&gt;&lt;img")
  })
})

describe("PopcanMark", () => {
  test("is a single-colour symbol at its size", () => {
    const html = renderToStaticMarkup(<PopcanMark size={40} />)
    expect(html).toContain('data-slot="popcan-mark"')
    expect(html).toContain('data-variant="plain"')
    expect(html).toContain('width="40"')
    expect(html).toContain('height="40"')
    expect(html).toContain('fill="currentColor"')
    expect(html).not.toContain("<rect")
  })

  test("defaults to its size and clamps bad sizes", () => {
    expect(renderToStaticMarkup(<PopcanMark />)).toContain(`width="${POPCAN_MARK_DEFAULT_SIZE}"`)
    expect(renderToStaticMarkup(<PopcanMark size={-3} />)).toContain(`width="${POPCAN_MARK_DEFAULT_SIZE}"`)
    expect(renderToStaticMarkup(<PopcanMark size={1e9} />)).toContain(`width="${BRAND_MAX_SIZE}"`)
  })

  test("the tile variant paints the brand tile with token colours", () => {
    const html = renderToStaticMarkup(<PopcanMark variant="tile" />)
    expect(html).toContain('data-variant="tile"')
    expect(html).toContain('class="fill-brand"')
    expect(html).toContain("text-brand-foreground")
  })
})

describe("PopcanWordmark", () => {
  test("sets the lowercase word in the heading font at its size", () => {
    const html = renderToStaticMarkup(<PopcanWordmark size={30} />)
    expect(html).toContain('data-slot="popcan-wordmark"')
    expect(html).toContain(">popcan</span>")
    expect(html).toContain("font-heading")
    expect(html).toContain("font-size:30px")
    expect(html).toContain('translate="no"')
  })
})

describe("PopcanLogo", () => {
  test("locks up a decorative mark and wordmark under one name", () => {
    const html = renderToStaticMarkup(<PopcanLogo />)
    expect(html).toContain('data-slot="popcan-logo"')
    expect(html).toContain('data-orientation="horizontal"')
    expect(html.match(/role="img"/g)).toHaveLength(1)
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2)
    expect(html).toContain(`width="${POPCAN_LOGO_DEFAULT_SIZE}"`)
  })

  test("stacks in a column", () => {
    const html = renderToStaticMarkup(<PopcanLogo orientation="stacked" variant="tile" size={64} />)
    expect(html).toContain('data-orientation="stacked"')
    expect(html).toContain("flex-col")
    expect(html).toContain('class="fill-brand"')
    expect(html).toContain('width="64"')
  })

  test.each([
    [32, "horizontal", { mark: 32, word: 26, gap: 9 }],
    [64, "stacked", { mark: 64, word: 27, gap: 10 }],
    [1, "stacked", { mark: 1, word: 1, gap: 0 }],
  ] as const)("metrics of %p %s", (size, orientation, expected) => {
    expect(logoMetrics(size, orientation)).toEqual(expected)
  })
})

describe("brandSize", () => {
  test.each([
    [undefined, 24],
    [0, 24],
    [-5, 24],
    [Number.NaN, 24],
    [Number.POSITIVE_INFINITY, 24],
    ["40", 24],
    [0.3, 1],
    [40.6, 41],
    [1e9, BRAND_MAX_SIZE],
  ])("%p becomes %p", (input, expected) => {
    expect(brandSize(input, 24)).toBe(expected)
  })
})

test("no source file carries a raw colour", () => {
  const dir = import.meta.dir
  const sources = readdirSync(dir).filter((name) => /\.tsx?$/.test(name) && !name.endsWith(".test.tsx"))
  for (const name of sources) expect(readFileSync(join(dir, name), "utf8")).not.toMatch(rawColour)
})
