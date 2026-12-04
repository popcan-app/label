import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AppWindow } from "./app-window"
import { PaletteBody } from "./command-palette"
import { InspectorGroup, KeyValueList, KeyValueRow } from "./inspector"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"
import { Splitter } from "./splitter"
import { StatusBar } from "./status-bar"
import { Toolbar } from "./toolbar"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const side = <p>side</p>
const toolbar = <Toolbar title="Files" />
const inspect = <p>inspect</p>
const status = <StatusBar>ready</StatusBar>

describe("AppWindow", () => {
  test("has landmarks and a splitter only where a panel can resize", () => {
    const markup = html(
      <AppWindow
        sidebar={side}
        sidebarSize={{ width: 240, onWidthChange: noop }}
        toolbar={toolbar}
        inspector={inspect}
        statusBar={status}
      >
        <p>content</p>
      </AppWindow>,
    )
    expect(markup).toContain('<aside data-slot="app-window-sidebar" aria-label="Sidebar"')
    expect(markup).toContain('aria-label="Inspector"')
    expect(markup).toContain("<main")
    expect(markup).toContain("<h1")
    expect(markup).toContain('<footer data-slot="status-bar" aria-label="Status"')
    expect(markup.match(/role="separator"/g)?.length).toBe(1)
    expect(markup).toContain('aria-label="Resize sidebar"')
  })
})

describe("Splitter", () => {
  test("exposes a focusable, clamped separator", () => {
    const markup = html(<Splitter value={900} onValueChange={noop} min={100} max={400} label="Resize" edge="start" />)
    expect(markup).toContain('tabindex="0"')
    expect(markup).toContain('aria-orientation="vertical"')
    expect(markup).toContain('aria-valuenow="400"')
  })
})

describe("SourceList", () => {
  test("marks the selected item as current and renders links for hrefs", () => {
    const markup = html(
      <SourceList label="Sections">
        <SourceListGroup label="Phones">
          <SourceListItem label="Pixel" selected />
          <SourceListItem label="Shared" href="#shared" />
        </SourceListGroup>
      </SourceList>,
    )
    expect(markup).toContain('<nav data-slot="source-list" aria-label="Sections"')
    expect(markup.match(/aria-current="page"/g)?.length).toBe(1)
    expect(markup).toContain('<button type="button" data-slot="source-list-item" aria-current="page"')
    expect(markup).toContain('<a data-slot="source-list-item" class=')
    expect(markup).toMatch(/<ul aria-labelledby="[^"]+"/)
  })
})

describe("Inspector", () => {
  test("key values form a description list inside a labelled section", () => {
    const markup = html(
      <InspectorGroup title="Details">
        <KeyValueList>
          <KeyValueRow label="Size" value="1.2 KB" />
        </KeyValueList>
      </InspectorGroup>,
    )
    expect(markup).toMatch(/<section data-slot="inspector-group" aria-labelledby="[^"]+"/)
    expect(markup).toContain("<dl")
    expect(markup).toContain("<dt")
    expect(markup).toContain("<dd")
  })
})

describe("PaletteBody", () => {
  const groups = [
    {
      id: "go",
      label: "Go to",
      items: [
        { id: "off", label: "Asleep tablet", disabled: true },
        { id: "shared folder", label: "Shared folder" },
      ],
    },
  ]

  test("is a combobox pointing at the first enabled option", () => {
    const markup = html(
      <PaletteBody groups={groups} onSelect={noop} placeholder="Search" emptyText="None" limit={50} label="Commands" />,
    )
    expect(markup).toContain('role="combobox"')
    expect(markup).toContain('role="listbox"')
    const active = markup.match(/aria-activedescendant="([^"]+)"/)?.[1]
    expect(active).toBeTruthy()
    expect(active).not.toContain(" ")
    expect(markup).toContain(`id="${active}" role="option" aria-selected="true"`)
    expect(markup).toContain('aria-disabled="true"')
  })

  test("shows the empty text when there is nothing", () => {
    const markup = html(
      <PaletteBody groups={[]} onSelect={noop} placeholder="Search" emptyText="Nothing found" limit={50} label="C" />,
    )
    expect(markup).toContain("Nothing found")
    expect(markup).not.toContain("aria-activedescendant")
    expect(markup).toContain('aria-expanded="false"')
  })
})

describe("Hostile text", () => {
  test("titles and labels are escaped", () => {
    const hostile = "<img src=x onerror=alert(1)>"
    const markup = html(
      <>
        <Toolbar title={hostile} subtitle={hostile} />
        <SourceList label={hostile}>
          <SourceListGroup label={hostile}>
            <SourceListItem label={hostile} />
          </SourceListGroup>
        </SourceList>
        <KeyValueList>
          <KeyValueRow label={hostile} value={hostile} />
        </KeyValueList>
      </>,
    )
    expect(markup).not.toContain("<img")
  })
})
