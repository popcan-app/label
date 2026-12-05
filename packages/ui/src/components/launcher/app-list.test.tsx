import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { AppList, AppListGroup, AppListItem } from "./app-list"

const html = renderToStaticMarkup

describe("AppList", () => {
  test("is a labelled listbox of grouped options", () => {
    const markup = html(
      <AppList label="Apps">
        <AppListGroup label="Pixel-ish" count={2}>
          <AppListItem name="Parcelo" packageName="net.example.parcelo" selected />
          <AppListItem name="Bankly" packageName="com.example.bankly" />
        </AppListGroup>
      </AppList>,
    )
    expect(markup).toMatch(/^<div data-slot="app-list" role="listbox" aria-label="Apps"/)
    expect(markup).toContain('role="group" aria-labelledby=')
    expect(markup.match(/role="option"/g)?.length).toBe(2)
    expect(markup.match(/aria-selected="true"/g)?.length).toBe(1)
    expect(markup).toContain(">2</span>")
  })

  test("a row keeps the icon, the text and the meta apart", () => {
    const markup = html(
      <AppListItem name="Parcelo" packageName="net.example.parcelo" color="amber" running size="788 MB" />,
    )
    expect(markup).toContain('data-color="amber"')
    expect(markup).toContain("size-7")
    expect(markup).toContain("grid min-w-0 flex-1")
    expect(markup).toContain("font-mono")
    expect(markup).toContain('aria-label="Running"')
    expect(markup).toContain(">788 MB</span>")
  })

  test("leaves the meta out when there is none", () => {
    const markup = html(<AppListItem name="Parcelo" />)
    expect(markup).not.toContain("app-list-item-meta")
    expect(markup).not.toContain("font-mono")
  })

  test("renders hostile names as text", () => {
    const hostile = "‮evil<img src=x onerror=alert(1)>"
    const markup = html(<AppListItem name={hostile} packageName={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).toContain('dir="auto"')
  })
})
