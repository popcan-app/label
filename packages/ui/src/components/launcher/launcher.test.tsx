import { sampleAppPaints } from "@popcan/tokens/widget-samples"
import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AppIcon } from "./app-icon"
import { appColors, appInk } from "./tint"
import { LauncherEditor } from "./launcher-editor"
import { LauncherGrid } from "./launcher-grid"
import type { LauncherSection } from "./launcher-order"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const buttonFor = (markup: string, label: string) =>
  (markup.match(/<button[^>]*>/g) ?? []).find((tag) => tag.includes(`aria-label="${label}"`)) ?? ""
const hostile = "<img src=x onerror=alert(1)><script>alert(2)</script>"

const sections: LauncherSection[] = [
  {
    id: "pinned",
    title: "Pinned",
    apps: [
      { id: "a", name: "Parcelo", running: true, activity: { label: "Agent", tone: "agent" } },
      { id: "b", name: "Bankly", blocked: true },
      { id: "h", name: "Ghost", hidden: true },
    ],
  },
  { id: "rest", title: "All apps", apps: [{ id: "c", name: "Notes" }] },
]

describe("AppIcon", () => {
  test("is decorative without a label and an image with one", () => {
    expect(html(<AppIcon name="Parcelo" />)).toMatch(
      /^<span data-slot="app-icon" data-color="[a-z]+" aria-hidden="true"/,
    )
    const labelled = html(<AppIcon name="Parcelo" label="Parcelo" />)
    expect(labelled).toContain('role="img"')
    expect(labelled).toContain('aria-label="Parcelo"')
    expect(labelled).toContain(">P</span>")
  })

  test("renders an image with empty alt when given a source", () => {
    const markup = html(<AppIcon name="Parcelo" src="/icon.png" />)
    expect(markup).toContain('<img src="/icon.png" alt=""')
    expect(markup).not.toContain("data-tone")
    expect(markup).not.toContain("data-color")
  })

  test("fills with a solid app colour, the one given or one picked from the name", () => {
    expect(html(<AppIcon name="Parcelo" color="amber" />)).toContain('data-color="amber"')
    expect(html(<AppIcon name="Parcelo" color="amber" />)).toContain("bg-app-amber text-app-ink-dark")
    expect(html(<AppIcon name="Parcelo" />)).toBe(html(<AppIcon name="Parcelo" />))
  })

  test("dark ink only on the light app colours", () => {
    for (const color of appColors) {
      const dark = html(<AppIcon name="X" color={color} />).includes("text-app-ink-dark")
      expect(dark).toBe(appInk(color) === "dark")
    }
  })

  test("an own paint is used as it is, unless it is not a colour or a named one is given", () => {
    const own = html(<AppIcon name="Parcelo" paint={sampleAppPaints.parcelo} />)
    expect(own).toContain(`--app-paint:${sampleAppPaints.parcelo}`)
    expect(own).toContain("text-app-ink-dark")
    expect(html(<AppIcon name="Parcelo" paint={sampleAppPaints.northbank} />)).not.toContain("text-app-ink-dark")
    expect(html(<AppIcon name="Parcelo" paint="url(//x)" />)).toBe(html(<AppIcon name="Parcelo" />))
    expect(html(<AppIcon name="Parcelo" color="amber" paint={sampleAppPaints.northbank} />)).toContain("bg-app-amber")
    expect(html(<AppIcon name="Parcelo" src="/i.png" paint={sampleAppPaints.northbank} />)).not.toContain("--app-paint")
  })

  test("a tone overrides the app colour", () => {
    const markup = html(<AppIcon name="Agent" tone="agent-solid" color="green" />)
    expect(markup).toContain('data-tone="agent-solid"')
    expect(markup).not.toContain("data-color")
  })

  test("renders a badge slot only when given one", () => {
    expect(html(<AppIcon name="Parcelo" />)).not.toContain("app-icon-badge")
    expect(html(<AppIcon name="Parcelo" badge={0} />)).toContain('data-slot="app-icon-badge"')
    expect(html(<AppIcon name="Parcelo" badge={false} />)).not.toContain("app-icon-badge")
  })

  test("escapes hostile names", () => {
    const markup = html(<AppIcon name={hostile} label={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

const grid = (props: Partial<Parameters<typeof LauncherGrid>[0]> = {}) =>
  html(<LauncherGrid label="Apps" sections={sections} onOpen={noop} onStop={noop} onBlockedChange={noop} {...props} />)

describe("LauncherGrid", () => {
  test("the screen variant lays tiles in a clamped number of columns", () => {
    expect(grid({ variant: "screen", columns: 6 })).toContain("grid-template-columns:repeat(6, minmax(0, 1fr))")
    expect(grid({ variant: "screen", columns: 400 })).toContain("grid-template-columns:repeat(12, minmax(0, 1fr))")
    expect(grid({ variant: "screen", columns: Number.NaN })).toContain(
      "grid-template-columns:repeat(4, minmax(0, 1fr))",
    )
    expect(grid()).not.toContain("grid-template-columns")
  })

  test("the screen variant keeps the wallpaper clear of the more button", () => {
    expect(grid()).toContain('data-slot="launcher-tile-more"')
    expect(grid({ variant: "screen" })).not.toContain('data-slot="launcher-tile-more"')
  })

  test("tiles take the app colour", () => {
    const markup = html(
      <LauncherGrid label="Apps" sections={[{ id: "s", apps: [{ id: "a", name: "Parcelo", color: "teal" }] }]} />,
    )
    expect(markup).toContain('data-color="teal"')
  })

  test("labelled group with titled sections and one tab stop", () => {
    const markup = grid()
    expect(markup).toMatch(/^<div data-slot="launcher-grid" data-variant="panel" role="group" aria-label="Apps"/)
    expect(markup.match(/data-slot="launcher-section"/g)?.length).toBe(2)
    expect(markup).toMatch(/<section data-slot="launcher-section" aria-labelledby="[^"]+"/)
    expect(markup.match(/data-slot="launcher-tile"/g)?.length).toBe(3)
    expect(markup.match(/<button[^>]*data-slot="launcher-tile"[^>]*tabindex="0"/g)?.length).toBe(1)
    expect(markup).not.toContain("Ghost")
  })

  test("tiles announce running and blocked in text, not only colour", () => {
    const markup = grid()
    expect(markup).toContain('data-running="true"')
    expect(markup).toContain('data-blocked="true"')
    expect(markup).toContain('<span class="sr-only">Running</span>')
    expect(markup).toContain('<span class="sr-only">Blocked</span>')
    expect(markup).toContain('data-slot="launcher-tile-activity"')
    expect(markup).toContain('title="Parcelo"')
  })

  test("more buttons have names and only exist with actions", () => {
    expect(grid()).toContain('aria-label="More for Parcelo"')
    expect(html(<LauncherGrid label="Apps" sections={sections} />)).not.toContain("launcher-tile-more")
  })

  test("caps tiles and shows the rest as a count", () => {
    const markup = grid({ maxTiles: 1, onShowAll: noop })
    expect(markup.match(/data-slot="launcher-tile"/g)?.length).toBe(1)
    expect(markup).toContain("2 more")
    expect(markup).toContain("Show all")
  })

  test("empty and loading states", () => {
    expect(grid({ sections: [] })).toContain('data-slot="empty"')
    expect(grid({ sections: [] })).toContain("No apps")
    expect(grid({ sections: [], labels: { empty: "Nothing installed" } })).toContain("Nothing installed")
    expect(grid({ sections: [{ id: "h", apps: [{ id: "x", name: "X", hidden: true }] }] })).toContain(
      'data-slot="empty"',
    )
    expect(grid({ sections: [], empty: <p>none yet</p> })).toContain("<p>none yet</p>")
    const loading = grid({ loading: true })
    expect(loading).toContain('aria-busy="true"')
    expect(loading).toContain('data-slot="skeleton"')
    expect(loading).not.toContain('data-slot="launcher-tile"')
  })

  test("escapes hostile names and titles", () => {
    const markup = grid({
      sections: [{ id: "x", title: hostile, apps: [{ id: "y", name: hostile, activity: { label: hostile } }] }],
    })
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain('dir="auto"')
  })
})

describe("LauncherEditor", () => {
  test("names every control and disables moves at the edges", () => {
    const markup = html(<LauncherEditor label="Arrange" value={sections} onChange={noop} />)
    expect(markup).toMatch(
      /^<div data-slot="launcher-editor" role="group" aria-label="Arrange" aria-describedby="[^"]+"/,
    )
    expect(markup).toContain('aria-label="Move Parcelo up"')
    expect(markup).toContain('aria-label="Move Notes down"')
    expect(buttonFor(markup, "Move Parcelo up")).toContain('disabled=""')
    expect(buttonFor(markup, "Move Notes down")).toContain('disabled=""')
    expect(buttonFor(markup, "Move Bankly up")).not.toContain('disabled=""')
    expect(buttonFor(markup, "Move Notes up")).not.toContain('disabled=""')
    expect(markup).toContain('aria-label="Show Ghost"')
    expect(markup).toContain('aria-label="Hide Parcelo"')
    expect(markup).toContain('data-slot="launcher-editor-hidden"')
    expect(markup).toContain('aria-live="polite"')
  })

  test("shows empty sections and caps rows", () => {
    const markup = html(
      <LauncherEditor
        label="Arrange"
        value={[...sections, { id: "e", title: "Work", apps: [] }]}
        maxItems={2}
        onChange={noop}
      />,
    )
    expect(markup).toContain("Empty")
    expect(markup.match(/data-slot="launcher-editor-item"/g)?.length).toBe(2)
    expect(markup).toContain("2 more not shown")
  })

  test("disabled editor disables every control", () => {
    const markup = html(<LauncherEditor label="Arrange" value={sections} onChange={noop} disabled />)
    const buttons = markup.match(/<button[^>]*>/g) ?? []
    expect(buttons.length).toBe(12)
    expect(buttons.every((b) => b.includes('disabled=""'))).toBe(true)
  })
})
