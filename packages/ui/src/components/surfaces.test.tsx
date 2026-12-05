import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { DeviceChip } from "./device-chip"
import { IconTile } from "./icon-tile"
import { Panel } from "./panel"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>‮evil<script>x</script>"
const icon = <svg />
const editButton = <button type="button">Edit</button>

function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
}

describe("Panel", () => {
  test("is a surface with a heading through SectionHeading that labels a section", () => {
    const markup = html(
      <Panel as="section" title="Where the money goes" action={editButton}>
        body
      </Panel>,
    )
    expect(markup).toMatch(/^<section data-slot="panel" data-padding="md" aria-labelledby="([^"]+)"/)
    const id = /aria-labelledby="([^"]+)"/.exec(markup)?.[1]
    expect(markup).toContain(`<h3 id="${id}"`)
    expect(markup).toContain('data-slot="panel-heading"')
    expect(markup).toContain("Where the money goes")
    expect(markup).toContain("bg-surface")
    expect(markup).toContain("body")
  })

  test("a div or list item is not labelled and an untitled panel has no heading", () => {
    expect(html(<Panel title="T">x</Panel>)).not.toContain("aria-labelledby")
    expect(html(<Panel as="li" title="T" />)).toMatch(/^<li /)
    const plain = html(<Panel padding="none">x</Panel>)
    expect(plain).not.toContain("panel-heading")
    expect(plain).toContain('data-padding="none"')
  })

  test("merges className and keeps hostile titles as text", () => {
    const markup = html(<Panel title={hostile} className="gap-5 p-0" />)
    expect(markup).toContain("gap-5")
    expect(markup).not.toContain("gap-2 ")
    expectEscaped(markup)
  })
})

describe("IconTile", () => {
  test("is decorative unless labelled", () => {
    expect(html(<IconTile icon={icon} />)).toContain('aria-hidden="true"')
    const labelled = html(<IconTile icon={icon} label="Agent" />)
    expect(labelled).toContain('role="img"')
    expect(labelled).toContain('aria-label="Agent"')
    expect(labelled).not.toContain("aria-hidden")
  })

  test.each([
    ["soft", "agent", "bg-agent-soft text-agent"],
    ["solid", "agent", "bg-agent text-agent-foreground"],
    ["soft", "neutral", "bg-muted text-muted-foreground"],
    ["solid", "ok", "bg-ok text-surface"],
    ["solid", "warn", "bg-warn text-surface"],
    ["soft", "brand", "bg-brand/14 text-foreground"],
  ] as const)("%s %s uses token colours", (variant, tone, classes) => {
    const markup = html(<IconTile icon={icon} variant={variant} tone={tone} />)
    expect(markup).toContain(classes)
    expect(markup).toContain(`data-tone="${tone}"`)
  })

  test.each([
    ["sm", "size-6"],
    ["md", "size-7.5"],
    ["lg", "size-9"],
    ["xl", "size-12"],
  ] as const)("size %s", (size, cls) => {
    expect(html(<IconTile icon={icon} size={size} />)).toContain(cls)
  })
})

describe("DeviceChip", () => {
  test("an installed device is a button with its name", () => {
    const markup = html(<DeviceChip name="Tablet 11″" icon={icon} onClick={noop} />)
    expect(markup).toContain('data-slot="device-chip"')
    expect(markup).toContain('type="button"')
    expect(markup).toContain('data-installed="true"')
    expect(markup).toContain("Tablet 11″")
  })

  test("a missing app offers to install with the label function", () => {
    const markup = html(<DeviceChip name="Phone" installed={false} />)
    expect(markup).toContain("Install on Phone")
    expect(markup).toContain("inset-ring-border")
    expect(html(<DeviceChip name="Phone" installed={false} installLabel={(n) => `Add to ${n}`} />)).toContain(
      "Add to Phone",
    )
  })

  test("hostile names stay text", () => {
    expectEscaped(html(<DeviceChip name={hostile} installed={false} />))
  })
})
