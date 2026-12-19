import { describe, expect, test } from "bun:test"
import { looks } from "@popcan/tokens/looks"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AppearancePanel } from "./appearance-panel"
import { PhoneLayout } from "./phone-layout"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const list = <p>the list</p>
const detail = <p>the detail</p>
const placeholder = <p>pick one</p>
const hostile = "<img src=x onerror=alert(1)>‮evil\u0007<script>x</script>"
const hostileNode = <p>{hostile}</p>

const slot = (markup: string, name: string) => {
  const start = markup.indexOf(`data-slot="${name}"`)
  const tagStart = markup.lastIndexOf("<", start)
  return markup.slice(tagStart, markup.indexOf(">", start) + 1)
}

describe("PhoneLayout", () => {
  test("renders both panes, labelled, with a back button", () => {
    const markup = html(
      <PhoneLayout view="detail" onBack={noop} list={list} detail={detail} listLabel="Phones" detailLabel="Phone" />,
    )
    expect(markup).toContain('data-slot="phone-layout"')
    expect(markup).toContain('data-view="detail"')
    expect(markup).toContain('aria-label="Phones"')
    expect(markup).toContain('aria-label="Phone"')
    expect(markup).toContain('aria-label="Back"')
    expect(markup).toContain("the list")
    expect(markup).toContain("the detail")
  })

  test("a detail with its own header drops ours, and the list can be wider", () => {
    const markup = html(
      <PhoneLayout view="detail" onBack={noop} list={list} detail={detail} detailHeader={false} listWidth="20rem" />,
    )
    expect(markup).not.toContain("phone-layout-header")
    expect(markup).not.toContain('aria-label="Back"')
    expect(markup).toContain("--phone-layout-list:20rem")
  })

  test("narrow mode hides the list while the detail shows", () => {
    const markup = html(<PhoneLayout mode="narrow" view="detail" onBack={noop} list={list} detail={detail} />)
    expect(slot(markup, "phone-layout-list")).toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
    expect(slot(markup, "phone-layout-detail")).not.toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
  })

  test("narrow mode hides the detail on the list view and shows the placeholder there", () => {
    const markup = html(
      <PhoneLayout mode="narrow" view="list" onBack={noop} list={list} detail={detail} placeholder={placeholder} />,
    )
    expect(slot(markup, "phone-layout-detail")).toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
    expect(slot(markup, "phone-layout-list")).not.toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
    expect(markup).toContain("pick one")
    expect(markup).not.toContain("the detail")
  })

  test("wide mode never hides a pane and hides the back header", () => {
    const markup = html(<PhoneLayout mode="wide" view="list" onBack={noop} list={list} detail={detail} />)
    expect(slot(markup, "phone-layout-list")).not.toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
    expect(slot(markup, "phone-layout-detail")).not.toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
    expect(slot(markup, "phone-layout-header")).toMatch(/class="[^"]*(?<![\w-])hidden(?![\w-])/)
  })

  test("auto mode decides by container width, not window size", () => {
    const markup = html(<PhoneLayout view="detail" onBack={noop} list={list} detail={detail} />)
    expect(markup).toContain("@container/phone-layout")
    expect(slot(markup, "phone-layout-list")).toContain("@max-3xl/phone-layout:hidden")
  })

  test("panes take programmatic focus so focus survives the push", () => {
    const markup = html(<PhoneLayout mode="narrow" view="detail" onBack={noop} list={list} detail={detail} />)
    expect(slot(markup, "phone-layout-list")).toContain('tabindex="-1"')
    expect(slot(markup, "phone-layout-detail")).toContain('tabindex="-1"')
  })

  test("the push and the back chevron flip in right-to-left", () => {
    const markup = html(<PhoneLayout mode="narrow" view="detail" onBack={noop} list={list} detail={detail} />)
    expect(slot(markup, "phone-layout-detail")).toContain("rtl:translate-x-[calc(var(--push)*-100%)]")
    expect(markup).toContain("rtl:-scale-x-100")
  })

  test("renders the title only when given", () => {
    const without = html(<PhoneLayout mode="narrow" view="detail" onBack={noop} list={list} detail={detail} />)
    expect(without).not.toContain("<h2")
    const titled = html(
      <PhoneLayout mode="narrow" view="detail" onBack={noop} list={list} detail={detail} detailTitle="Phone 1" />,
    )
    expect(titled).toMatch(/<h2[^>]*dir="auto"[^>]*>Phone 1<\/h2>/)
  })

  test("escapes hostile titles and content", () => {
    const markup = html(
      <PhoneLayout view="detail" onBack={noop} list={hostileNode} detail={hostileNode} detailTitle={hostile} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain("&lt;img")
  })
})

describe("AppearancePanel", () => {
  test("renders every look as a radio with name and scheme, the chosen one checked", () => {
    const markup = html(<AppearancePanel look="ink" onLookChange={noop} glass onGlassChange={noop} />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup.match(/role="radio"/g)?.length).toBe(looks.length)
    for (const look of looks) expect(markup).toContain(`data-look="${look.id}"`)
    expect(markup).toMatch(/role="radio" aria-checked="true"[^>]*value="ink"/)
    expect(markup).toContain(">Dark<")
    expect(markup).toContain(">Light<")
    expect(markup.match(/role="switch"/g)?.length).toBe(1)
  })

  test("labels the radio group", () => {
    const markup = html(
      <AppearancePanel look="milk" onLookChange={noop} glass onGlassChange={noop} lookLabel="Theme" />,
    )
    const id = /<p id="([^"]+)"[^>]*>Theme<\/p>/.exec(markup)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`aria-labelledby="${id}"`)
  })

  test("lookLabel null drops the visible label and names the group from looksLabel", () => {
    const markup = html(<AppearancePanel look="milk" onLookChange={noop} lookLabel={null} looksLabel="Theme" />)
    expect(markup).not.toContain("<p id=")
    expect(markup).toMatch(/role="radiogroup"[^>]*aria-label="Theme"/)
  })

  test("leaves the glass switch out without its callback", () => {
    const markup = html(<AppearancePanel look="milk" onLookChange={noop} />)
    expect(markup).not.toContain('role="switch"')
  })

  test("shows follow system only with its callback", () => {
    const markup = html(
      <AppearancePanel
        look="milk"
        onLookChange={noop}
        glass={false}
        onGlassChange={noop}
        followSystem
        onFollowSystemChange={noop}
      />,
    )
    expect(markup.match(/role="switch"/g)?.length).toBe(2)
    expect(markup).toContain("Match system")
    expect(markup).toMatch(/role="switch" aria-checked="true"/)
    expect(markup).toMatch(/role="switch" aria-checked="false"/)
  })

  test("following the system checks no look and marks the current one", () => {
    const markup = html(
      <AppearancePanel
        look="ink"
        onLookChange={noop}
        glass
        onGlassChange={noop}
        followSystem
        onFollowSystemChange={noop}
        currentLabel="now"
      />,
    )
    expect(markup).not.toMatch(/role="radio" aria-checked="true"/)
    expect(markup.match(/ · now/g)?.length).toBe(1)
  })

  test("disables every control", () => {
    const markup = html(
      <AppearancePanel
        look="milk"
        onLookChange={noop}
        glass
        onGlassChange={noop}
        disabled
        onFollowSystemChange={noop}
      />,
    )
    expect(markup.match(/role="radio"[^>]*disabled=""/g)?.length).toBe(looks.length)
    expect(markup.match(/role="switch"[^>]*disabled=""/g)?.length).toBe(2)
  })

  test("renders zero looks without crashing", () => {
    const markup = html(<AppearancePanel look="milk" onLookChange={noop} glass onGlassChange={noop} looks={[]} />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).not.toContain('role="radio"')
  })

  test("escapes hostile look names", () => {
    const markup = html(
      <AppearancePanel
        look="milk"
        onLookChange={noop}
        glass
        onGlassChange={noop}
        looks={[{ id: "milk", name: hostile, scheme: "light" }]}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
