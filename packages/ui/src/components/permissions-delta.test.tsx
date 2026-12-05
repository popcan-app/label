import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { PermissionsDelta } from "./permissions-delta"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>"

describe("PermissionsDelta", () => {
  test("lists added and removed with glyphs and headings, never colour alone", () => {
    const markup = html(
      <PermissionsDelta
        added={[{ id: "a", label: "Use devices", risky: true }]}
        removed={[{ id: "r", label: "Send mail", risky: true }]}
      />,
    )
    expect(markup).toContain('data-change="added"')
    expect(markup).toContain('data-change="removed"')
    expect(markup).toContain(">Added<")
    expect(markup).toContain(">Removed<")
    expect(markup).toContain(">+<")
    expect(markup).toContain(">−<")
    expect(markup.match(/>Risky</g)?.length).toBe(1)
    expect(markup).toContain("1 risky permission added: Use devices")
  })

  test("headings default to level 3 and follow headingLevel", () => {
    expect(html(<PermissionsDelta added={[{ id: "a", label: "A" }]} />)).toMatch(/<h3[^>]*>/)
    const nested = html(<PermissionsDelta added={[{ id: "a", label: "A" }]} headingLevel={5} />)
    expect(nested).toMatch(/<h5[^>]*>/)
    expect(nested).not.toContain("<h3")
  })

  test("removed risky items are not flagged", () => {
    const markup = html(<PermissionsDelta removed={[{ id: "r", label: "Send mail", risky: true }]} />)
    expect(markup).not.toContain("Risky")
    expect(markup).not.toContain('data-slot="permissions-delta-risky"')
  })

  test("shows the empty state without changes", () => {
    expect(html(<PermissionsDelta />)).toContain("No permission changes")
    const markup = html(<PermissionsDelta unchanged={[{ id: "u", label: "Read contacts" }]} />)
    expect(markup).toContain("No permission changes")
    expect(markup).toContain("1 unchanged")
  })

  test("unchanged stay collapsed until opened", () => {
    const items = [{ id: "u", label: "Read contacts" }]
    const closed = html(<PermissionsDelta added={[{ id: "a", label: "A" }]} unchanged={items} />)
    expect(closed).toContain('aria-expanded="false"')
    expect(closed).not.toContain("Read contacts")
    const open = html(<PermissionsDelta unchanged={items} unchangedOpen />)
    expect(open).toContain('aria-expanded="true"')
    expect(open).toContain("Read contacts")
  })

  test("caps long lists", () => {
    const added = Array.from({ length: 25 }, (_, index) => ({ id: String(index), label: `P${index}` }))
    const markup = html(<PermissionsDelta added={added} maxItems={10} />)
    expect(markup.match(/data-slot="permissions-delta-item"/g)?.length).toBe(10)
    expect(markup).toContain("and 15 more")
  })

  test("hostile labels render as text", () => {
    const markup = html(<PermissionsDelta added={[{ id: "x", label: hostile, description: hostile }]} />)
    expect(markup).not.toContain("<img")
  })
})
