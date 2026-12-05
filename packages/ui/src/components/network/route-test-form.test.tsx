import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { RouteTestForm } from "./route-test-form"

const noop = () => {}
const devices = [
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
]
const apps = [{ value: "streambox", label: "StreamBox" }]

describe("RouteTestForm", () => {
  test("is a labelled section with labelled fields and an empty live result", () => {
    const markup = renderToStaticMarkup(<RouteTestForm devices={devices} apps={apps} onTest={noop} />)
    expect(markup).toMatch(/<section data-slot="route-test-form" aria-labelledby="([^"]+)"[^>]*>.*<h2 id="\1"/)
    expect(markup).toContain(">Device<")
    expect(markup).toContain(">App<")
    expect(markup).toContain(">Address<")
    expect(markup).toContain('aria-live="polite"')
    expect(markup).not.toContain("empty:hidden")
    expect(markup).not.toContain(">Matches<")
    expect(markup).toMatch(/<button[^>]*type="submit" disabled=""/)
  })

  test("shows the matched rule position and the exit", () => {
    const markup = renderToStaticMarkup(
      <RouteTestForm
        devices={devices}
        apps={apps}
        defaultDevice="tablet"
        defaultAddress="video.streambox.example"
        onTest={noop}
        result={{ rule: 4, exit: <span>Mullvad</span> }}
      />,
    )
    expect(markup).toContain(">rule 4<")
    expect(markup).toContain("<span>Mullvad</span>")
    expect(markup).toContain('value="video.streambox.example"')
    expect(markup).not.toMatch(/<button[^>]*type="submit" disabled=""/)
  })

  test("renders hostile option labels and addresses as text", () => {
    const hostile = "<img src=x onerror=alert(1)>‮"
    const markup = renderToStaticMarkup(
      <RouteTestForm devices={[{ value: "h", label: hostile }]} apps={apps} defaultAddress={hostile} onTest={noop} />,
    )
    expect(markup).not.toContain("<img src=x")
  })

  test("without devices or apps the selects and the button are disabled", () => {
    const markup = renderToStaticMarkup(
      <RouteTestForm devices={[]} apps={[]} defaultAddress="example.com" onTest={noop} />,
    )
    expect(markup.match(/role="combobox"[^>]*disabled=""/g)?.length).toBe(2)
    expect(markup).toMatch(/<button[^>]*type="submit" disabled=""/)
  })
})
