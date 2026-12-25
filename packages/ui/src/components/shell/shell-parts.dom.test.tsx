import "@popcan/storybook-kit/dom"
import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Sidebar } from "../sidebar"
import { SourceList } from "../source-list"
import { AccountMenu } from "./account-menu"
import { AppShell } from "./app-shell"
import { ConnectionBanner } from "./connection-banner"
import { ModeSwitch } from "./mode-switch"
import { PageHeader } from "./page-header"
import { SectionGroup, SectionRow } from "./section-group"
import { InboxButton } from "./shell-top"
import { TaskGroup, TaskLink } from "./task-link"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const rows = (node: ReactNode) => html(<SourceList label="Rows">{node}</SourceList>)
const noop = () => {}
const icon = <svg />
const sidebar = <p>side</p>
const header = <PageHeader title="Apps" />
const banner = <ConnectionBanner />

const widthOf = (sidebarWidth?: number) =>
  /app-shell-sidebar"[^>]*--app-shell-panel:([\d.]+)rem/.exec(
    html(
      <AppShell sidebar={sidebar} sidebarWidth={sidebarWidth}>
        content
      </AppShell>,
    ),
  )?.[1]

describe("AppShell", () => {
  test("has a skip link, a labelled sidebar and one main region that holds the page header", () => {
    const markup = html(
      <AppShell sidebar={sidebar} header={header}>
        content
      </AppShell>,
    )
    const target = /data-slot="app-shell-skip" href="#([^"]+)"[^>]*>Skip to content</.exec(markup)?.[1]
    expect(target).toBeTruthy()
    expect(markup).toContain(`id="${target}" data-slot="app-shell-content" tabindex="-1"`)
    expect(markup).toContain('<aside data-slot="app-shell-sidebar" aria-label="Sidebar"')
    expect(markup.match(/<main/g)).toHaveLength(1)
    expect(markup.indexOf("<main")).toBeLessThan(markup.indexOf("<h1"))
    expect(markup).not.toContain("status-bar")
  })

  test("the sidebar is 264 pixels in rem, and a stored width is kept inside its range", () => {
    expect(widthOf()).toBe("16.5")
    expect(widthOf(320)).toBe("20")
    expect(widthOf(90)).toBe("13.75")
    expect(widthOf(2000)).toBe("23.75")
    expect(widthOf(Number.NaN)).toBe("16.5")
  })

  test("the banner sits in a live region that is there before it is needed", () => {
    const region = '<div data-slot="app-shell-banner" role="status" aria-live="polite"'
    expect(html(<AppShell sidebar={sidebar}>content</AppShell>)).toContain(region)
    const lost = html(
      <AppShell sidebar={sidebar} banner={banner}>
        content
      </AppShell>,
    )
    expect(lost).toContain(region)
    expect(lost).toContain("No connection to your server")
  })
})

describe("Sidebar", () => {
  test("the quiet variant has no pattern and the brand one keeps it", () => {
    expect(html(<Sidebar variant="quiet">nav</Sidebar>)).not.toContain("sidebar-pattern")
    expect(html(<Sidebar>nav</Sidebar>)).toContain("sidebar-pattern")
  })
})

describe("sidebar parts", () => {
  test("the bell says its count", () => {
    expect(html(<InboxButton count={2} />)).toContain('aria-label="Inbox, 2 things need you"')
    expect(html(<InboxButton count={1} />)).toContain('aria-label="Inbox, 1 thing needs you"')
    const none = html(<InboxButton count={Number.NaN} />)
    expect(none).toContain('aria-label="Inbox, nothing needs you"')
    expect(none).not.toContain("count-badge")
  })

  test("the mode switch is a named group whose chosen icon is checked", () => {
    const markup = html(<ModeSwitch mode="develop" onModeChange={noop} />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('aria-label="Mode"')
    expect(markup).toMatch(/aria-checked="true"[^>]*aria-label="Develop"/)
    expect(markup).toMatch(/aria-checked="false"[^>]*aria-label="Phone and tasks"/)
  })

  test("a section row reads its count and its dot, and hides a zero", () => {
    const section = { id: "apps", label: "Apps", icon, countLabel: "3 updates" }
    const markup = rows(<SectionRow section={{ ...section, count: 3, status: { status: "ok", label: "On" } }} />)
    expect(markup).toContain('<span class="sr-only">3 updates</span>')
    expect(markup).toContain('role="img" aria-label="On"')
    expect(rows(<SectionRow section={{ ...section, count: 0 }} />)).not.toContain("source-list-count")
  })

  test("the open section is shown even when it is not pinned", () => {
    const sections = [
      { id: "mail", label: "Mail", icon },
      { id: "pages", label: "Pages", icon },
    ]
    const show = (current: string) =>
      rows(<SectionGroup sections={sections} pinned={["mail"]} onPinnedChange={noop} current={current} />)
    expect(show("mail")).not.toContain("Pages")
    expect(show("pages")).toMatch(/aria-current="page"[^>]*>.*Pages/)
  })

  test("every state of a task has a text", () => {
    for (const [state, label] of [
      ["live", "Working now"],
      ["waiting", "Waiting for you"],
      ["failed", "Failed"],
      ["done", "Done"],
    ] as const) {
      expect(rows(<TaskLink title="Pay" state={state} />)).toContain(`<span class="sr-only">${label}</span>`)
      expect(rows(<TaskLink title="Pay" state={state} detailed time="14:20" />)).toContain(`${label} · 14:20`)
    }
  })

  test("a task group without tasks says so", () => {
    expect(rows(<TaskGroup onNew={noop} />)).toContain("No tasks yet")
    expect(rows(<TaskGroup onNew={noop}>{false}</TaskGroup>)).toContain("No tasks yet")
  })

  test("the account row shows the first letter of a name, whatever it is made of", () => {
    expect(html(<AccountMenu name=" éva" items={[]} />)).toContain(">É<")
    expect(html(<AccountMenu name="" items={[]} />)).toContain("Account menu")
  })
})

describe("hostile text", () => {
  test("names are escaped", () => {
    const hostile = "<img src=x onerror=alert(1)>"
    const markup = html(
      <>
        <PageHeader title={hostile} status={hostile} tabs={[{ id: "a", label: hostile }]} tab="a" />
        <AccountMenu name={hostile} server={hostile} items={[]} />
        <SourceList label={hostile}>
          <SectionRow section={{ id: "a", label: hostile, icon: null }} />
          <TaskLink title={hostile} state="live" />
        </SourceList>
      </>,
    )
    expect(markup).not.toContain("<img")
  })
})
