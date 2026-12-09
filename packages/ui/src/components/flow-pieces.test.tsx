import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Callout } from "./callout"
import { ChangeGroup, ChangeItem } from "./change-list"
import { ChipGroup } from "./chip-group"
import { KeyValueGrid } from "./data-display/key-value-grid"
import { TextDiff } from "./data-display/text-diff"
import { NoticeItem, NoticeList } from "./notice-list"
import { StageFlow } from "./stage-flow"
import { StatusLabel } from "./status-dot"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>"

describe("StageFlow", () => {
  const stages = [
    { id: "a", label: "Packed", value: "4" },
    { id: "b", label: "Sent", value: "2", description: "On the truck", tone: "primary" as const },
  ]

  test("is a labelled list of numbered stages with the current one marked", () => {
    const markup = html(<StageFlow stages={stages} current={1} label="Delivery" />)
    expect(markup).toContain('<ol data-slot="stage-flow" aria-label="Delivery"')
    expect(markup).toContain("1 · Packed")
    expect(markup).toContain("2 · Sent")
    expect(markup.match(/aria-current="step"/g)?.length).toBe(1)
    expect(markup).toContain('data-tone="primary"')
    expect(markup).toContain("On the truck")
  })

  test("drops numbers on request and renders nothing without stages", () => {
    expect(html(<StageFlow stages={stages} numbered={false} />)).not.toContain("1 · ")
    expect(html(<StageFlow stages={[]} />)).toBe("")
  })

  test("escapes text", () => {
    expect(html(<StageFlow stages={[{ id: "x", label: hostile, value: hostile }]} />)).not.toContain("<img")
  })
})

describe("ChipGroup", () => {
  const items = [
    { value: "all", label: "All", count: 7 },
    { value: "drafts", label: "Drafts", count: 2 },
  ]

  test("is a named group of toggle chips with one pressed", () => {
    const markup = html(<ChipGroup items={items} label="Show" value="drafts" />)
    expect(markup).toContain('role="group" aria-label="Show"')
    expect(markup.match(/aria-pressed="true"/g)?.length).toBe(1)
    expect(markup).toMatch(/aria-pressed="true"[^>]*data-value="drafts"/)
    expect(markup).toContain('data-slot="chip-count"')
  })

  test("presses the first chip when nothing is chosen", () => {
    const markup = html(<ChipGroup items={items} label="Show" />)
    expect(markup).toMatch(/aria-pressed="true"[^>]*data-value="all"/)
  })
})

describe("ChangeList", () => {
  test("a group is a section named by its heading with the count", () => {
    const markup = html(
      <ChangeGroup title="Chapters" count={2}>
        <ChangeItem kind="added" title="Chapter 4" />
      </ChangeGroup>,
    )
    const id = markup.match(/aria-labelledby="([^"]+)"/)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`id="${id}"`)
    expect(markup).toContain("Chapters · 2")
    expect(markup).toContain("<ul")
  })

  test("each kind has its own word and tone, and labels can be replaced", () => {
    expect(html(<ChangeItem kind="added" title="A" />)).toContain(">New<")
    expect(html(<ChangeItem kind="changed" title="A" />)).toContain('data-tone="warn"')
    expect(html(<ChangeItem kind="removed" title="A" />)).toContain(">Removed<")
    expect(html(<ChangeItem kind="added" title="A" labels={{ added: "Added" }} />)).toContain(">Added<")
  })
})

describe("TextDiff", () => {
  test("marks the old text as deleted and the new as inserted, with spoken labels", () => {
    const markup = html(<TextDiff before="eight" after="nine" />)
    expect(markup).toMatch(/<del[^>]*><span class="sr-only">Before: <\/span>eight<\/del>/)
    expect(markup).toMatch(/<ins[^>]*><span class="sr-only">After: <\/span>nine<\/ins>/)
  })

  test("renders one side alone and nothing when both are empty", () => {
    expect(html(<TextDiff after="nine" />)).not.toContain("<del")
    expect(html(<TextDiff before="" after="" />)).toBe("")
  })
})

describe("NoticeList", () => {
  test("a notice with href is a link, with onSelect a button, otherwise static", () => {
    expect(
      html(
        <NoticeItem status="warn" href="#a" action="Fix">
          Text
        </NoticeItem>,
      ),
    ).toContain('<a href="#a"')
    expect(
      html(
        <NoticeItem status="warn" onSelect={() => {}}>
          Text
        </NoticeItem>,
      ),
    ).toContain('<button type="button"')
    const plain = html(<NoticeItem status="ok">Text</NoticeItem>)
    expect(plain).not.toContain("<a ")
    expect(plain).not.toContain("<button")
  })

  test("the dot is spoken only with a status label", () => {
    expect(
      html(
        <NoticeItem status="warn" statusLabel="Needs attention">
          T
        </NoticeItem>,
      ),
    ).toContain('aria-label="Needs attention"')
    expect(html(<NoticeItem status="warn">T</NoticeItem>)).toContain('aria-hidden="true"')
    expect(html(<NoticeList />)).toContain('data-slot="notice-list"')
  })
})

describe("StatusLabel", () => {
  test("shows a decorative dot next to visible text, toned on request", () => {
    const markup = html(
      <StatusLabel status="ok" toned>
        Healthy
      </StatusLabel>,
    )
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain("Healthy")
    expect(markup).toContain("text-ok")
    expect(html(<StatusLabel status="ok">Healthy</StatusLabel>)).not.toContain("text-ok")
  })
})

describe("Callout bar", () => {
  test("is a flat strip with a bottom border instead of a rounded card", () => {
    const markup = html(
      <Callout variant="bar" tone="info" title="3 edits wait">
        Body
      </Callout>,
    )
    expect(markup).toContain('data-variant="bar"')
    expect(markup).toContain("border-b")
    expect(markup).not.toContain("rounded-2xl")
    expect(html(<Callout>Card</Callout>)).toContain('data-variant="card"')
  })
})

describe("KeyValueGrid inline", () => {
  test("renders term · description rows", () => {
    const markup = html(<KeyValueGrid layout="inline" items={[{ label: "Editor", value: "writes pages" }]} />)
    expect(markup).toContain('data-layout="inline"')
    expect(markup).toContain("<dt")
    expect(markup).toContain("writes pages")
    expect(markup).toMatch(/<span aria-hidden="true"[^>]*>·<\/span>/)
  })
})
