import { describe, expect, test } from "bun:test"
import type { ReactElement, ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AppWindow } from "./app-window"
import { PaletteBody } from "./command-palette"
import { CountBadge } from "./count-badge"
import { InspectorBox, InspectorGroup, KeyValueList, KeyValueRow } from "./inspector"
import { Sidebar, SidebarBrand, SidebarButton } from "./sidebar"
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
const row = (node: ReactElement) => html(<SourceList label="Rows">{node}</SourceList>)
const wideIcon = <span className="size-7">G</span>
const brandHeader = <SidebarBrand logo={<svg />} name="popcan" tagline="Your phones, your server" />
const dockContent = <p>activity</p>
const footerButton = <SidebarButton label="Settings" shortcut="⌘," />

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
    expect(markup).toMatch(/<aside id="[^"]+" data-slot="app-window-sidebar" aria-label="Sidebar"/)
    expect(markup).toContain('aria-label="Inspector"')
    expect(markup).toContain("<main")
    expect(markup).toContain("<h1")
    expect(markup).toContain('<footer data-slot="status-bar" aria-label="Status"')
    expect(markup.match(/role="separator"/g)?.length).toBe(1)
    expect(markup).toContain('aria-label="Resize sidebar"')
  })

  test("puts the inspector under the toolbar, inside the main column", () => {
    const markup = html(
      <AppWindow sidebar={side} toolbar={toolbar} inspector={inspect} statusBar={status}>
        <p>content</p>
      </AppWindow>,
    )
    const main = markup.indexOf('data-slot="app-window-main"')
    const bar = markup.indexOf('data-slot="toolbar"')
    const inspector = markup.indexOf('data-slot="app-window-inspector"')
    const footer = markup.indexOf('data-slot="status-bar"')
    expect(main).toBeGreaterThan(-1)
    expect(bar).toBeGreaterThan(main)
    expect(inspector).toBeGreaterThan(bar)
    expect(footer).toBeGreaterThan(inspector)
    expect(markup).toContain("text-sm")
  })

  test("starts with a skip link to the main region", () => {
    const markup = html(
      <AppWindow sidebar={side} toolbar={toolbar}>
        <p>content</p>
      </AppWindow>,
    )
    const link = /<a data-slot="app-window-skip" href="#([^"]+)"[^>]*>Skip to content<\/a>/.exec(markup)
    expect(link).not.toBeNull()
    expect(markup.indexOf("app-window-skip")).toBeLessThan(markup.indexOf("app-window-sidebar"))
    expect(markup).toContain(`<main id="${link?.[1] ?? ""}" tabindex="-1"`)
    expect(markup).toContain("focus:not-sr-only")
  })

  test("sizes panels in rem and folds them behind toggles in a narrow window", () => {
    const markup = html(
      <AppWindow sidebar={side} sidebarSize={{ width: 240 }} inspector={inspect}>
        <p>content</p>
      </AppWindow>,
    )
    expect(markup).toContain("--app-window-panel:15rem")
    expect(markup).toContain("--app-window-panel:18.75rem")
    expect(markup).toContain("@container/app-window")
    expect(markup).toContain("@max-2xl/app-window:hidden @max-2xl/app-window:w-auto @max-2xl/app-window:data-open:flex")
    const toggles = [...markup.matchAll(/aria-expanded="false" aria-controls="([^"]+)"/g)].map((m) => m[1])
    expect(toggles).toHaveLength(2)
    for (const id of toggles) expect(markup).toContain(`<aside id="${id}"`)
    expect(markup).toMatch(/data-slot="app-window-panels" class="[^"]* hidden @max-2xl\/app-window:flex"/)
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
          <SourceListItem label="Phone" selected />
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

describe("SourceList rows", () => {
  test("an app icon wider than a glyph keeps its own width so the name never overlaps it", () => {
    const markup = html(
      <SourceList label="Apps">
        <SourceListGroup>
          <SourceListItem icon={wideIcon} label="Greenleaf Market" description="com.example.greenleaf" />
        </SourceListGroup>
      </SourceList>,
    )
    const slot = /<span aria-hidden="true" data-slot="source-list-icon" class="([^"]+)"/.exec(markup)?.[1] ?? ""
    expect(slot).not.toMatch(/(^| )(size|w|h)-\d/)
    expect(slot).toContain("shrink-0")
    expect(markup).toContain("min-h-11.5")
    expect(markup).toContain("font-medium")
  })

  test("plain navigation rows are compact and highlight only when asked", () => {
    const plain = html(
      <SourceList label="Sections">
        <SourceListGroup>
          <SourceListItem label="Inbox" selected />
        </SourceListGroup>
      </SourceList>,
    )
    expect(plain).toContain("min-h-7")
    expect(plain).not.toContain("data-highlight=")
    const nav = html(
      <SourceList label="Sections" highlightOnFocus>
        <SourceListGroup>
          <SourceListItem label="Inbox" selected />
        </SourceListGroup>
      </SourceList>,
    )
    expect(nav).toContain('data-highlight="true"')
  })

  test("sizes give 28, 36 and 46 pixel rows and a description defaults to the tall one", () => {
    expect(row(<SourceListItem label="Appearance" size="md" />)).toContain("min-h-9")
    expect(row(<SourceListItem label="Chat" size="lg" />)).toContain("min-h-11.5")
    expect(row(<SourceListItem label="Chat" description="Phone" />)).toContain('data-size="lg"')
    expect(row(<SourceListItem label="Inbox" />)).toContain('data-size="sm"')
  })

  test("a toned icon sits in a tile sized for the row", () => {
    const markup = html(
      <SourceList label="Chats">
        <SourceListItem size="lg" iconTone="agent" icon={wideIcon} label="Chat" description="Phone · now" />
      </SourceList>,
    )
    const tile = /data-slot="source-list-icon" data-tone="agent" class="([^"]+)"/.exec(markup)?.[1] ?? ""
    expect(tile).toContain("size-7.5")
    expect(tile).toContain("bg-agent-soft")
    expect(tile).toContain("text-agent")
    expect(markup).toContain("text-label text-muted-foreground")
  })

  test("a plain count is muted text with its label for screen readers, and bad numbers render nothing", () => {
    const markup = html(
      <SourceList label="Labels">
        <SourceListItem label="Receipts" count={12.7} countLabel="12 messages" />
      </SourceList>,
    )
    expect(markup).toContain('data-slot="source-list-count"')
    expect(markup).toContain('<span aria-hidden="true">12</span><span class="sr-only">12 messages</span>')
    expect(markup).not.toContain("rounded-full")
    for (const count of [Number.NaN, -1, Number.POSITIVE_INFINITY]) {
      const bad = html(
        <SourceList label="Labels">
          <SourceListItem label="Receipts" count={count} />
        </SourceList>,
      )
      expect(bad).not.toContain("source-list-count")
    }
  })
})

describe("CountBadge", () => {
  test("shows text in place of the number and keeps the label", () => {
    const markup = html(<CountBadge count={6} text="6/12" label="6 of 12 earned" tone="brand" />)
    expect(markup).toContain(">6/12<")
    expect(markup).toContain('<span class="sr-only">6 of 12 earned</span>')
    expect(markup).toContain("bg-brand/14")
  })

  test("agent work uses the soft agent tone and zero hides the pill", () => {
    expect(html(<CountBadge count={2} label="2 need you" tone="agent-soft" />)).toContain("bg-agent-soft")
    expect(html(<CountBadge count={0} label="none" />)).toBe("")
  })
})

describe("Sidebar", () => {
  test("renders brand, dock and footer buttons in their slots", () => {
    const markup = html(
      <Sidebar header={brandHeader} dock={dockContent} footer={footerButton}>
        <p>nav</p>
      </Sidebar>,
    )
    expect(markup).toContain('data-slot="sidebar-brand"')
    expect(markup).toContain('<div data-slot="sidebar-dock"')
    expect(markup).not.toMatch(/data-slot="sidebar-dock"[^>]*aria-label/)
    expect(markup).toContain('aria-keyshortcuts="⌘,"')
    expect(markup.indexOf("nav")).toBeLessThan(markup.indexOf("activity"))
  })

  test("leaves the dock out when there is none", () => {
    expect(html(<Sidebar>nav</Sidebar>)).not.toContain("sidebar-dock")
  })
})

describe("Inspector", () => {
  test("a key label is not capped, so the value gives way first", () => {
    const markup = html(<KeyValueRow label="Automatic backups" value="Every night at 03:00" />)
    const dt = /<dt class="([^"]+)"/.exec(markup)?.[1] ?? ""
    const dd = /<dd class="([^"]+)"/.exec(markup)?.[1] ?? ""
    expect(dt).not.toContain("max-w")
    expect(dt).not.toContain("shrink-0")
    expect(dd).toContain("shrink-[100]")
    expect(markup).toContain('title="Automatic backups"')
  })

  test("group titles use the 11.5px label step", () => {
    expect(html(<InspectorGroup title="Details" />)).toContain("text-label font-semibold")
  })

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

  test("values truncate with their full text as a title and boxes hold rows", () => {
    const markup = html(
      <>
        <KeyValueList>
          <KeyValueRow label="Package" value="com.example.greenleaf" mono />
        </KeyValueList>
        <InspectorBox>
          <p>row</p>
        </InspectorBox>
      </>,
    )
    expect(markup).toContain('title="com.example.greenleaf"')
    expect(markup).toContain('data-slot="inspector-box"')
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
        <SidebarBrand logo={null} name={hostile} tagline={hostile} />
        <CountBadge count={1} text={hostile} label={hostile} />
        <SourceList label={hostile}>
          <SourceListGroup label={hostile}>
            <SourceListItem label={hostile} description={hostile} />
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
