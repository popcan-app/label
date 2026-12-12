import { describe, expect, test } from "bun:test"
import { sampleWalletPasses, sampleWidgetNow, sampleWidgets } from "@popcan/storybook-kit"
import { renderToStaticMarkup } from "react-dom/server"
import { parseWalletPass, parseWidget, widgetBlockAt } from "./parse"
import type { WalletPass, WidgetDefinition } from "./schema"
import { WalletPassView, WidgetView } from "./widget-view"

function def(input: unknown): WidgetDefinition {
  const result = parseWidget(input)
  if (!result.ok) throw new Error("sample failed to parse")
  return result.value
}

function pass(input: unknown): WalletPass {
  const result = parseWalletPass(input)
  if (!result.ok) throw new Error("sample failed to parse")
  return result.value
}

const slots: Record<string, string> = {
  text: "widget-text",
  stat: "widget-stat",
  progress: "widget-progress",
  tier: "widget-tier",
  list: "widget-list",
  chart: "widget-chart",
  code: "widget-code",
  image: "widget-image",
  button: "widget-button",
  row: "widget-row",
  divider: "widget-divider",
  updated: "widget-updated",
  caption: "widget-caption",
  ring: "widget-ring",
  cta: "widget-cta",
  shortcuts: "widget-shortcuts",
  gallery: "widget-gallery",
  wallet: "wallet-face",
}

function types(blocks: WidgetDefinition["blocks"]): string[] {
  return blocks.flatMap((block) => [block.type, ...(block.type === "row" ? types(block.blocks) : [])])
}

describe("WidgetView", () => {
  test.each(Object.entries(sampleWidgets))("renders sample %s", (_, sample) => {
    const widget = def(sample)
    const markup = renderToStaticMarkup(<WidgetView widget={widget} now={sampleWidgetNow} />)
    expect(markup).toContain('data-slot="widget-card"')
    expect(markup).toContain(`data-widget-id="${widget.id}"`)
    for (const type of types(widget.blocks)) expect(markup).toContain(`data-slot="${slots[type]}"`)
  })

  test("samples cover every block type", () => {
    const seen = new Set(Object.values(sampleWidgets).flatMap((sample) => types(def(sample).blocks)))
    expect([...seen].toSorted()).toEqual(Object.keys(slots).toSorted())
  })

  test("card props come from the definition and can be overridden", () => {
    const widget = def(sampleWidgets.points)
    const markup = renderToStaticMarkup(<WidgetView widget={widget} formatUpdated={() => "14:03"} />)
    expect(markup).toContain('data-tone="tint"')
    expect(markup).toContain('data-accent="ok"')
    expect(markup).toContain('data-size="m"')
    expect(markup).toContain("Made by Built-in agent, updated 14:03")
    const overridden = renderToStaticMarkup(<WidgetView widget={widget} tone="plain" size="w" />)
    expect(overridden).toContain('data-tone="plain"')
    expect(overridden).toContain('data-size="w"')
  })

  test("invalid blocks are gone, valid ones stay", () => {
    const markup = renderToStaticMarkup(<WidgetView widget={def(sampleWidgets.invalid)} />)
    expect(markup).toContain("This block survives.")
    expect(markup).toContain("Still here")
    expect(markup).not.toContain("javascript:")
    expect(markup).not.toContain("svg+xml")
    expect(markup).not.toContain("Unknown block type")
  })

  test("hostile text renders escaped", () => {
    const widget = def({
      version: 1,
      id: "w",
      title: "<img src=x onerror=alert(1)>",
      blocks: [{ type: "text", text: "<script>alert(1)</script>‮gnp.exe" }],
    })
    const markup = renderToStaticMarkup(<WidgetView widget={widget} />)
    expect(markup).not.toContain("<script>")
    expect(markup).not.toContain("<img src=x")
    expect(markup).not.toContain("‮")
    expect(markup).toContain("&lt;script&gt;")
  })

  test("images never send a referrer", () => {
    const markup = renderToStaticMarkup(<WidgetView widget={def(sampleWidgets.image)} />)
    expect(markup).toContain('referrerPolicy="no-referrer"')
  })

  test("list items show their image without a referrer", () => {
    const markup = renderToStaticMarkup(<WidgetView widget={def(sampleWidgets.parcels)} />)
    expect(markup).toContain('data-slot="widget-list-image"')
    expect(markup.match(/data-slot="status-dot"/g)?.length).toBe(3)
  })

  test("block labels reach the nested blocks", () => {
    const widget = def({
      version: 1,
      id: "w",
      title: "T",
      blocks: [
        { type: "list", items: [] },
        { type: "chart", kind: "bar", values: [], label: "Visits" },
        { type: "gallery", items: [{ id: "g", label: "Shot", failed: true }] },
      ],
    })
    const markup = renderToStaticMarkup(
      <WidgetView
        widget={widget}
        blockLabels={{ list: { empty: "Leer" }, chart: { empty: "Keine Daten" }, gallery: { failedLabel: "Fehler" } }}
      />,
    )
    expect(markup).toContain("Leer")
    expect(markup).toContain("Keine Daten")
    expect(markup).toContain("Fehler")
  })

  test("button paths resolve back to the block", () => {
    const widget = def(sampleWidgets.tier)
    const button = widgetBlockAt(widget, "blocks.2.blocks.2")
    expect(button?.type).toBe("button")
    expect(button?.type === "button" && button.fields?.map((field) => field.kind)).toEqual([
      "number",
      "select",
      "switch",
      "text",
    ])
  })
})

describe("WalletPassView", () => {
  test.each(Object.entries(sampleWalletPasses))("renders sample %s", (_, sample) => {
    const value = pass(sample)
    const markup = renderToStaticMarkup(<WalletPassView pass={value} />)
    expect(markup).toContain('data-slot="wallet-face"')
    expect(markup).toContain(`data-pass-id="${value.id}"`)
  })

  test("numbers are masked unless revealed", () => {
    const value = pass(sampleWalletPasses.loyalty)
    expect(renderToStaticMarkup(<WalletPassView pass={value} />)).toContain("•••• 5678")
    expect(renderToStaticMarkup(<WalletPassView pass={value} revealNumber />)).toContain("GL 4400 1234 5678")
  })

  test("stamps, meter and code render their parts", () => {
    expect(renderToStaticMarkup(<WalletPassView pass={pass(sampleWalletPasses.stamps)} />)).toContain(
      'data-slot="wallet-stamps"',
    )
    expect(renderToStaticMarkup(<WalletPassView pass={pass(sampleWalletPasses.gift)} />)).toContain('data-slot="meter"')
    expect(renderToStaticMarkup(<WalletPassView pass={pass(sampleWalletPasses.transit)} />)).toContain('data-kind="qr"')
  })
})
