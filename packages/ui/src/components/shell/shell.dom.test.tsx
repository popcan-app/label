import { click, focused, mount, press, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { act, useMemo, useState } from "react"
import { SourceList, SourceListGroup } from "../source-list"
import { AccountMenu } from "./account-menu"
import { AppShell } from "./app-shell"
import { PageHeader, type PageAction } from "./page-header"
import { SectionGroup, SectionRow, type ShellSection } from "./section-group"
import { ShellBar, SidebarTop } from "./shell-top"
import { TaskGroup } from "./task-link"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

async function render(node: Parameters<typeof mount>[0]): Promise<Mounted> {
  mounted = await mount(node)
  return mounted
}

function find(selector: string, name?: string, within: ParentNode = document): HTMLElement {
  const found = [...within.querySelectorAll<HTMLElement>(selector)].find(
    (x) => name === undefined || x.getAttribute("aria-label") === name || x.textContent?.includes(name),
  )
  if (!found) throw new Error(`no ${selector} ${name ?? ""}`)
  return found
}

function layout(name: "clientWidth" | "scrollWidth" | "offsetWidth", value: (element: HTMLElement) => number) {
  const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, name)
  Object.defineProperty(HTMLElement.prototype, name, {
    configurable: true,
    get(this: HTMLElement) {
      return value(this)
    },
  })
  return () => {
    if (own) Object.defineProperty(HTMLElement.prototype, name, own)
    else Reflect.deleteProperty(HTMLElement.prototype, name)
  }
}

const noop = () => {}

const drawer = () => document.querySelector<HTMLElement>('[data-slot="app-shell-drawer"]')

const sections: ShellSection[] = [
  { id: "home", label: "Home", icon: null },
  { id: "apps", label: "Apps", icon: null },
  { id: "pages", label: "Pages", icon: null },
]

function Shell({ onSearch = noop }: { onSearch?: () => void }) {
  const [page, setPage] = useState("home")
  const [pinned, setPinned] = useState(["home", "apps"])
  const sidebar = useMemo(
    () => (
      <>
        <SidebarTop mark="P" homeHref="#home" onSearch={onSearch} />
        <SourceList label="Sections">
          <SectionGroup
            sections={sections}
            pinned={pinned}
            onPinnedChange={setPinned}
            current={page}
            onOpen={setPage}
          />
        </SourceList>
      </>
    ),
    [page, pinned, onSearch],
  )
  const bar = useMemo(() => <ShellBar mark="P" homeHref="#home" onSearch={onSearch} />, [onSearch])
  const header = useMemo(() => <PageHeader pageKey={page} title={`Page ${page}`} />, [page])
  return (
    <AppShell sidebar={sidebar} bar={bar} header={header}>
      <button type="button">In the page</button>
    </AppShell>
  )
}

function TaskShell({ onNew }: { onNew: () => void }) {
  const tasks = useMemo(
    () => (
      <SourceList label="Tasks">
        <TaskGroup onNew={onNew} />
      </SourceList>
    ),
    [onNew],
  )
  return <AppShell sidebar={tasks}>content</AppShell>
}

const openMenu = async () => {
  await click(find("button", "Menu"))
  await settle()
}

describe("AppShell", () => {
  test("the skip link moves the focus into the content", async () => {
    await render(<Shell />)
    await click(find('[data-slot="app-shell-skip"]'))
    expect(focused()).toBe(find('[data-slot="app-shell-content"]'))
  })

  test("the edge of the sidebar moves with the arrow keys and Enter brings the default back", async () => {
    const widths: number[] = []
    const node = (width: number) => (
      <AppShell sidebar="side" sidebarWidth={width} onSidebarWidthChange={(next) => widths.push(next)}>
        content
      </AppShell>
    )
    await render(node(300))
    const edge = find('[role="separator"]', "Resize sidebar")
    await press("ArrowRight", {}, edge)
    await press("End", {}, edge)
    await press("Enter", {}, edge)
    expect(widths).toEqual([316, 380, 264])
  })

  test("the menu takes the focus, hides the rest and gives the focus back on Escape", async () => {
    await render(<Shell />)
    const menu = find("button", "Menu")
    expect(menu.getAttribute("aria-expanded")).toBe("false")
    await openMenu()
    expect(drawer()?.getAttribute("role")).toBe("dialog")
    expect(drawer()?.contains(focused())).toBe(true)
    expect(find('[data-slot="app-shell-main"]').closest('[aria-hidden="true"]')).not.toBeNull()
    find("button", "In the page").focus()
    await settle()
    expect(drawer()?.contains(focused())).toBe(true)
    await press("Escape")
    await settle()
    expect(drawer()).toBeNull()
    expect(focused()).toBe(menu)
  })

  test("a press outside and the close button shut the menu", async () => {
    await render(<Shell />)
    await openMenu()
    await click(find('[data-slot="app-shell-scrim"]'))
    await settle()
    expect(drawer()).toBeNull()
    await openMenu()
    await click(find("button", "Close menu"))
    await settle()
    expect(drawer()).toBeNull()
  })

  test("choosing a page in the menu shuts it and the new title takes the focus", async () => {
    await render(<Shell />)
    await openMenu()
    await click(find('[data-slot="source-list-item"]', "Apps", drawer()!))
    await settle()
    expect(drawer()).toBeNull()
    expect(focused()?.tagName).toBe("H1")
    expect(focused()?.textContent).toBe("Page apps")
  })

  test("choosing the page that is already open gives the focus back to the menu button", async () => {
    await render(<Shell />)
    await openMenu()
    await click(find('[data-slot="source-list-item"]', "Home", drawer()!))
    await settle()
    expect(drawer()).toBeNull()
    expect(focused()).toBe(find("button", "Menu"))
  })

  test("search from the menu shuts it first", async () => {
    let searched = 0
    await render(<Shell onSearch={() => searched++} />)
    await openMenu()
    await click(find("button", "Search", drawer()!))
    await settle()
    expect(searched).toBe(1)
    expect(drawer()).toBeNull()
  })

  test("a new task started from the menu shuts it", async () => {
    let started = 0
    await render(<TaskShell onNew={() => started++} />)
    await openMenu()
    await click(find("button", "New task", drawer()!))
    await settle()
    expect(started).toBe(1)
    expect(drawer()).toBeNull()
  })

  test("the menu shuts when the window grows and the sidebar fits again", async () => {
    const watched: (() => void)[] = []
    const original = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        watched.push(callback)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    const rects = spyOn(HTMLElement.prototype, "getClientRects")
    rects.mockReturnValue([new DOMRect(0, 0, 390, 48)] as unknown as DOMRectList)
    try {
      await render(<Shell />)
      await openMenu()
      for (const resized of watched) resized()
      await settle()
      expect(drawer()).not.toBeNull()
      rects.mockReturnValue([] as unknown as DOMRectList)
      await act(async () => {
        for (const resized of watched) resized()
      })
      await settle()
      expect(drawer()).toBeNull()
      expect(focused()?.getAttribute("data-slot")).toBe("app-shell-content")
    } finally {
      rects.mockRestore()
      globalThis.ResizeObserver = original
    }
  })
})

describe("SectionGroup", () => {
  test("More lists every section, pins from the keyboard and stays open", async () => {
    await render(<Shell />)
    const more = find('[data-slot="source-list-item"]', "More")
    more.focus()
    await click(more)
    await settle()
    const menu = find('[data-slot="sections-menu"]')
    const open = [...menu.querySelectorAll<HTMLElement>('[data-slot="section-open"]')]
    expect(open.map((x) => x.textContent)).toEqual(["Home", "Apps", "Pages"])
    open[0]?.focus()
    await press("End")
    expect(focused()).toBe(open[2]!)
    const pins = [...menu.querySelectorAll<HTMLElement>('[data-slot="section-pin"]')]
    expect(pins.map((x) => x.getAttribute("aria-pressed"))).toEqual(["true", "true", "false"])
    pins[0]?.focus()
    await press("ArrowDown")
    expect(focused()).toBe(pins[1]!)
    await press("ArrowDown")
    expect(focused()?.tagName).toBe("BUTTON")
    expect(focused()?.getAttribute("aria-label")).toBe("Pin Pages to the sidebar")
    await click(pins[2]!)
    expect(pins[2]?.getAttribute("aria-pressed")).toBe("true")
    expect(find('[data-slot="section-group"]').textContent).toContain("Pages")
    expect(document.querySelector('[data-slot="sections-menu"]')).not.toBeNull()
  })

  test("a section opened from More leaves the focus on its title", async () => {
    await render(<Shell />)
    await click(find('[data-slot="source-list-item"]', "More"))
    await settle()
    await click(find('[data-slot="section-open"]', "Pages"))
    await settle()
    expect(document.querySelector('[data-slot="sections-menu"]')).toBeNull()
    expect(focused()?.textContent).toBe("Page pages")
  })

  test("arrow keys walk over the rows and More", async () => {
    await render(<Shell />)
    find('[data-slot="source-list-item"]', "Apps").focus()
    await press("ArrowDown")
    expect(focused()?.textContent).toBe("More")
  })

  test("a row can be a link", async () => {
    const opened: string[] = []
    await render(
      <SourceListGroup>
        <SectionRow
          section={{ id: "apps", label: "Apps", icon: null, href: "#apps" }}
          onOpen={(id, event) => {
            event.preventDefault()
            opened.push(id)
          }}
        />
      </SourceListGroup>,
    )
    await click(find('a[href="#apps"]'))
    expect(opened).toEqual(["apps"])
  })
})

describe("AccountMenu", () => {
  test("opens from the keyboard and gives the focus back", async () => {
    const chosen: string[] = []
    await render(
      <AccountMenu
        name="Alex"
        items={[{ id: "settings", label: "Settings", onSelect: () => chosen.push("settings") }]}
      />,
    )
    const row = find('[data-slot="account-menu-trigger"]')
    row.focus()
    await press("Enter")
    await settle()
    expect(find('[role="menuitem"]').textContent).toBe("Settings")
    await press("Enter", {}, find('[role="menuitem"]'))
    await settle()
    expect(chosen).toEqual(["settings"])
    expect(focused()).toBe(row)
  })
})

describe("PageHeader", () => {
  test("the title takes the focus after a navigation, never on the first page", async () => {
    const page = await render(<PageHeader pageKey="home" title="Home" />)
    expect(focused()).toBe(document.body)
    await page.rerender(<PageHeader pageKey="home" title="Home again" />)
    expect(focused()).toBe(document.body)
    await page.rerender(<PageHeader pageKey="apps" title="Apps" />)
    expect(focused()?.textContent).toBe("Apps")
  })

  test("what does not fit goes into menus and leaves the line", async () => {
    const chosen: string[] = []
    const actions: PageAction[] = ["New", "Export", "Delete"].map((label) => ({
      id: label,
      label,
      onSelect: () => chosen.push(label),
    }))
    const tabs = [
      { id: "recent", label: "Recent" },
      { id: "numbers", label: "Numbers" },
    ]
    const restore = [
      layout("clientWidth", () => 400),
      layout("scrollWidth", () => 100),
      layout("offsetWidth", (x) => (x.dataset.slot === "page-header-tabs" ? 200 : 80)),
    ]
    try {
      const picked: string[] = []
      await render(
        <PageHeader title="Calls" tabs={tabs} tab="recent" onTabChange={(id) => picked.push(id)} actions={actions} />,
      )
      expect(find('[data-slot="page-header-tabs"]').className).toContain("invisible")
      const hidden = [...document.querySelectorAll('[data-slot="page-header-action"]')].map((x) =>
        x.className.includes("invisible"),
      )
      expect(hidden).toEqual([false, true, true])
      await click(find("button", "More actions"))
      await settle()
      const items = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
      expect(items.map((x) => x.textContent)).toEqual(["Export", "Delete"])
      await click(items[1]!)
      await settle()
      expect(chosen).toEqual(["Delete"])
      await click(find('button[aria-haspopup="menu"]', "Recent"))
      await settle()
      await click(find('[role="menuitemradio"]', "Numbers"))
      expect(picked).toEqual(["numbers"])
    } finally {
      for (const undo of restore) undo()
    }
  })
})
