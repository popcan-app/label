import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { AccessMatrix, type AccessCapability, type AccessRow } from "./access-matrix"
import { LevelSelect, type LevelOption } from "./level-select"

type Level = "none" | "read" | "write"

const noop = () => {}
const levels: LevelOption<Level>[] = [
  { value: "none", label: "None", tone: "neutral" },
  { value: "read", label: "Read", tone: "primary" },
  { value: "write", label: "Read and edit", tone: "agent" },
]
const capabilities: AccessCapability<Level>[] = [
  { id: "contacts", label: "Contacts", levels },
  { id: "calls", label: "Call log", levels: levels.slice(0, 2) },
]
const rows: AccessRow<Level>[] = [
  { id: "agent", name: "Built-in agent", description: "Names only", levels: { contacts: "read", calls: "none" } },
  { id: "editor", name: "Code editor", levels: { contacts: "write" }, disabled: true },
]

describe("LevelSelect", () => {
  test("is a pill whose name says the subject and the level, toned by the level", () => {
    const markup = renderToStaticMarkup(
      <LevelSelect label="Camera" value="write" options={levels} onValueChange={noop} />,
    )
    expect(markup).toContain('role="combobox"')
    expect(markup).toContain('data-slot="level-select"')
    expect(markup).toContain('data-tone="agent"')
    expect(markup).toContain('aria-label="Camera: Read and edit"')
  })

  test("an unknown value shows the placeholder in the neutral tone", () => {
    const markup = renderToStaticMarkup(
      <LevelSelect label="Camera" value={"admin" as Level} options={levels} onValueChange={noop} />,
    )
    expect(markup).toContain('aria-label="Camera: Not set"')
    expect(markup).toContain('data-tone="neutral"')
    expect(markup).toContain("Not set")
  })

  test("no options disables it", () => {
    const markup = renderToStaticMarkup(
      <LevelSelect label="Camera" value={undefined} options={[]} onValueChange={noop} />,
    )
    expect(markup).toMatch(/role="combobox"[^>]*disabled=""/)
  })
})

describe("AccessMatrix", () => {
  test("is a table with a header row, row headers and one select per capability", () => {
    const markup = renderToStaticMarkup(
      <AccessMatrix label="Agents" capabilities={capabilities} rows={rows} onLevelChange={noop} />,
    )
    expect(markup).toContain('role="table" aria-label="Agents" aria-rowcount="3"')
    expect(markup.match(/role="columnheader"/g)?.length).toBe(3)
    expect(markup.match(/role="rowheader"/g)?.length).toBe(2)
    expect(markup.match(/role="combobox"/g)?.length).toBe(4)
    expect(markup).toContain('aria-label="Built-in agent · Names only · Contacts: Read"')
    expect(markup).toContain('aria-label="Code editor · Call log: Not set"')
    expect(markup.match(/role="combobox"[^>]*disabled=""/g)?.length).toBe(2)
    expect(markup).toContain("--access-columns:minmax(11rem,1fr) repeat(2, minmax(7.25rem,8.75rem))")
  })

  test("zero rows shows the empty text in a spanning cell", () => {
    const markup = renderToStaticMarkup(
      <AccessMatrix label="Apps" capabilities={capabilities} rows={[]} onLevelChange={noop} empty="No apps yet" />,
    )
    expect(markup).toContain('role="cell" aria-colspan="3"')
    expect(markup).toContain("No apps yet")
    expect(markup).toContain('aria-rowcount="2"')
    expect(markup).toContain('role="row" aria-rowindex="2"')
  })

  test("caps rows and says how many are not shown", () => {
    const many = Array.from({ length: 12 }, (_, index) => ({ id: `r${index}`, name: `App ${index}`, levels: {} }))
    const markup = renderToStaticMarkup(
      <AccessMatrix label="Apps" capabilities={capabilities} rows={many} maxRows={10} onLevelChange={noop} />,
    )
    expect(markup.match(/data-slot="access-matrix-row"/g)?.length).toBe(10)
    expect(markup).toContain("2 more not shown")
    expect(markup).toContain('aria-rowcount="13"')
  })

  test("renders hostile names as text with auto direction", () => {
    const hostile = "<img src=x onerror=alert(1)>‮"
    const markup = renderToStaticMarkup(
      <AccessMatrix
        label="Apps"
        capabilities={capabilities}
        rows={[{ id: "h", name: hostile, description: hostile, levels: {} }]}
        onLevelChange={noop}
      />,
    )
    expect(markup).not.toContain("<img src=x")
    expect(markup.match(/dir="auto"/g)?.length).toBeGreaterThanOrEqual(2)
  })
})
