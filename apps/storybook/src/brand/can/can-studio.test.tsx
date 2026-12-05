import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { CanStudio } from "./can-studio"
import { wearPlan } from "./wear"
import { COLORS, FLAVOURS, ICON_IDS, ICON_NAMES, LIMITS } from "./catalog"

const markup = renderToStaticMarkup(<CanStudio />)

function inputLabelled(html: string, label: string): string {
  const labelTag = html.match(new RegExp(`<label[^>]*for="([^"]+)"[^>]*>${label}</label>`))
  const id = labelTag?.[1]
  if (!id) throw new Error(`no label ${label}`)
  const input = html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`))
  if (!input) throw new Error(`no input for ${label}`)
  return input[0]
}

describe("CanStudio", () => {
  test("renders the stage without WebGL", () => {
    expect(markup).toContain('data-slot="can-studio"')
    expect(markup).toContain('role="img" aria-label="3D model of a Popcan can. Drag to turn, scroll or pinch to zoom."')
    expect(markup).toContain('role="group" aria-label="Camera"')
    for (const view of ["Lid", "Three quarter", "Side", "Under"]) expect(markup).toContain(`>${view}</span></button>`)
    expect(markup).toContain('aria-label="Flat app icon"')
  })

  test("offers Plain and every flavour", () => {
    expect(markup).toContain(">Plain</span>")
    for (const f of FLAVOURS) expect(markup).toContain(`title="${f.name}">${f.name}</span>`)
  })

  test("offers every swatch and tab icon by name", () => {
    for (const c of COLORS) expect(markup).toContain(`aria-label="${c.name}"`)
    for (const icon of ICON_IDS) expect(markup).toContain(`aria-label="${ICON_NAMES[icon]}"`)
  })

  test("labels the three text inputs and caps them", () => {
    const cases = [
      ["Printed on the side", LIMITS.text, "POPCAN"],
      ["Stamped on the lid", LIMITS.lidText, "PLEASE RECYCLE"],
      ["Printed on the bottom", LIMITS.bottomText, "BEST BEFORE 12 2027"],
    ] as const
    for (const [label, max, value] of cases) {
      const input = inputLabelled(markup, label)
      expect(input).toContain(`maxLength="${max}"`)
      expect(input).toContain(`value="${value}"`)
      expect(input).toContain('spellCheck="false"')
    }
  })

  test("has the spin switch on by default", () => {
    const sw = markup.match(/<button[^>]*role="switch"[^>]*>/)?.[0] ?? ""
    expect(sw).toContain('aria-checked="true"')
    expect(markup).toContain(">Turn slowly</label>")
  })

  test("starts from the initial state", () => {
    const html = renderToStaticMarkup(<CanStudio initialState={{ flavour: "solid", spin: false, text: "" }} />)
    expect(html).toMatch(/<button[^>]*aria-pressed="true"[^>]*><canvas[^>]*><\/canvas><span[^>]*title="Plain"/)
    expect(html.match(/<button[^>]*role="switch"[^>]*>/)?.[0]).toContain('aria-checked="false"')
    expect(inputLabelled(html, "Printed on the side")).toContain('value=""')
  })

  test("renders hostile text as text", () => {
    const html = renderToStaticMarkup(<CanStudio initialState={{ text: '<img src=x onerror="1">‮' }} />)
    expect(html).not.toContain("<img src=x")
  })
})

describe("CanStudio wear", () => {
  test("shows the serial, the condition and a wear meter", () => {
    const worn = renderToStaticMarkup(<CanStudio initialState={{ serial: 42 }} />)
    expect(worn).toContain("Serial number")
    expect(worn).toContain("No. 00042")
    expect(worn).toContain("Another can")
    expect(worn).toMatch(/Factory New|Minimal Wear|Field-Tested/)
    expect(worn).toContain('role="meter"')
    expect(worn).toContain('value="42"')
    expect(worn).toContain('inputMode="numeric"')
    expect(worn).toContain(`aria-valuenow="${wearPlan(42).float}"`)
    expect(worn).toContain('aria-live="polite"')
  })

  test("clamps a hostile initial state", () => {
    const hostile = renderToStaticMarkup(
      <CanStudio initialState={{ serial: Number.NaN, text: "W".repeat(10_000), lidText: "‮".repeat(500) }} />,
    )
    expect(hostile).toContain("No. 00001")
    expect(hostile).not.toContain("\u202e".repeat(LIMITS.lidText + 1))
    expect(hostile).not.toContain("W".repeat(LIMITS.text + 1))
  })
})
