import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ActionForm } from "./action-form"
import type { ActionField } from "./action-form-values"
import { DevicePicker, type PickableDevice } from "./device-picker"
import { WalletFace } from "./wallet-face"
import {
  WidgetButton,
  WidgetCard,
  WidgetDivider,
  WidgetImage,
  WidgetList,
  WidgetProgress,
  WidgetRow,
  WidgetStat,
  WidgetText,
  WidgetTier,
  WidgetUpdated,
} from "./widget-card"
import { WidgetChart } from "./widget-chart"
import { WidgetCode } from "./widget-code"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>‮gnp.exe"
const qr = Array.from({ length: 21 }, (_, y) => Array.from({ length: 21 }, (_cell, x) => (x * y) % 3 === 0))

describe("WidgetCard", () => {
  test("names the card, carries tone and accent, renders blocks", () => {
    const markup = html(
      <WidgetCard title="Balance" tone="tint" accent="ok" size="m">
        <WidgetStat value="18,450" unit="pts" delta="+1,200" caption="this week" />
        <WidgetRow>
          <WidgetText>Hello</WidgetText>
        </WidgetRow>
        <WidgetDivider />
        <WidgetUpdated at={0} now={5 * 60_000} by="Built-in agent" />
      </WidgetCard>,
    )
    expect(markup).toContain('<article data-slot="widget-card" data-tone="tint" data-accent="ok" data-size="m"')
    expect(markup).toContain('aria-label="Balance"')
    expect(markup).toContain("col-span-2")
    for (const slot of ["widget-card-header", "widget-stat", "widget-row", "widget-text", "widget-divider"]) {
      expect(markup).toContain(`data-slot="${slot}"`)
    }
    expect(markup).toContain("Updated 5 min ago")
  })

  test("solid falls back to tint for accents without a foreground", () => {
    expect(html(<WidgetCard title="T" tone="solid" accent="warn" />)).toContain('data-tone="tint"')
    expect(html(<WidgetCard title="T" tone="solid" accent="agent" />)).toContain('data-tone="solid"')
  })

  test("loading, error and bare branches", () => {
    const loading = html(
      <WidgetCard title="T" loading>
        <p>content</p>
      </WidgetCard>,
    )
    expect(loading).toContain('aria-busy="true"')
    expect(loading).toContain('data-slot="skeleton"')
    expect(loading).not.toContain("content")
    const failed = html(<WidgetCard title="T" error="Could not read the app" />)
    expect(failed).toContain('data-slot="widget-card-error"')
    expect(html(<WidgetCard title="T" hideHeader />)).not.toContain("widget-card-header")
  })

  test("hostile text is escaped", () => {
    const markup = html(
      <WidgetCard title={hostile}>
        <WidgetText>{hostile}</WidgetText>
        <WidgetList items={[{ id: "1", title: hostile, detail: hostile }]} />
      </WidgetCard>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain("&lt;script&gt;")
  })
})

describe("blocks", () => {
  test("progress and tier are meters with clamped values", () => {
    const progress = html(<WidgetProgress value={150} max={100} label="Activated" valueText="3/4" />)
    expect(progress).toContain('role="meter"')
    expect(progress).toContain('aria-valuenow="100"')
    const tier = html(<WidgetTier name="Gold" value={Number.NaN} max={0} label="Progress to Platinum" />)
    expect(tier).toContain('aria-valuenow="0"')
    expect(tier).toContain('aria-valuemax="0"')
    expect(html(<WidgetProgress value={0.7} max={1} label="L" />)).toContain('aria-valuenow="0.7"')
    expect(html(<WidgetTier name="T" value={-5} label="L" />)).toContain('aria-valuenow="0"')
  })

  test("list caps items and shows the rest as a count", () => {
    const items = Array.from({ length: 9 }, (_, i) => ({ id: `i${i}`, title: `Item ${i}` }))
    const markup = html(<WidgetList items={items} maxItems={3} />)
    expect(markup.match(/<li/g)?.length).toBe(3)
    expect(markup).toContain("+6 more")
    const empty = html(<WidgetList items={[]} empty="No orders" className="extra" />)
    expect(empty).toContain("No orders")
    expect(empty).toMatch(/data-slot="widget-list"[^>]*class="[^"]*extra/)
    expect(empty).not.toContain("<li")
  })

  test("image requires alt and button is a real button", () => {
    expect(html(<WidgetImage src="https://example.com/a.png" alt="A receipt" />)).toContain('alt="A receipt"')
    expect(html(<WidgetButton onClick={noop}>Open</WidgetButton>)).toMatch(
      /<button data-slot="widget-button"[^>]*type="button"/,
    )
  })

  test("updated renders nothing without a time or author", () => {
    expect(html(<WidgetUpdated />)).toBe("")
  })
})

describe("WidgetChart", () => {
  test.each(["line", "spark", "bar"] as const)("%p draws a labelled svg", (kind) => {
    const markup = html(<WidgetChart kind={kind} values={[1, 3, 2]} label="Points this month" />)
    expect(markup).toContain(`data-kind="${kind}"`)
    expect(markup).toContain('role="img" aria-label="Points this month"')
    expect(markup).not.toContain("NaN")
  })

  test("empty and NaN-only values show the empty text", () => {
    expect(html(<WidgetChart values={[]} label="L" />)).toContain("No data")
    expect(html(<WidgetChart kind="bar" values={[Number.NaN]} label="L" empty="Nothing yet" />)).toContain(
      "Nothing yet",
    )
  })

  test("bar labels render only when they match the bars", () => {
    const matched = html(<WidgetChart kind="bar" values={[1, 2]} labels={["Mon", "Tue"]} label="L" />)
    expect(matched).toContain("Tue")
    expect(html(<WidgetChart kind="bar" values={[1, 2]} labels={["Mon"]} label="L" />)).not.toContain("Mon")
  })
})

describe("WidgetCode", () => {
  test("qr draws the matrix on paper with a quiet zone", () => {
    const markup = html(<WidgetCode kind="qr" modules={qr} label="Entry code" caption="EX-1234" />)
    expect(markup).toContain('data-size="21"')
    expect(markup).toContain('viewBox="-2 -2 25 25"')
    expect(markup).toContain("bg-paper")
    expect(markup).toContain('role="img" aria-label="Entry code"')
    expect(markup).toContain("<figcaption")
  })

  test("empty qr and barcode stay well formed", () => {
    expect(html(<WidgetCode kind="qr" modules={[]} label="Code" />)).toContain('viewBox="-2 -2 4 4"')
    const bars = html(<WidgetCode kind="barcode" bars={[2, 1, 1, 1, 3]} label="Card barcode" />)
    expect(bars).toContain('data-bars="3"')
    expect(bars).toContain('viewBox="0 0 8 1"')
    expect(html(<WidgetCode kind="barcode" bars={[]} label="Card barcode" />)).toContain('viewBox="0 0 1 1"')
  })
})

describe("WalletFace", () => {
  test("masks the number and names it for screen readers", () => {
    const markup = html(<WalletFace name="Greenleaf" number="GL 4400 1234 5678" tone="agent" />)
    expect(markup).toContain('data-slot="wallet-face"')
    expect(markup).toContain("bg-agent")
    expect(markup).toContain("•••• 5678")
    expect(markup).not.toContain("4400")
    expect(markup).toContain("Number ending in 5678")
  })

  test("reveals on request and compact hides the bottom", () => {
    expect(html(<WalletFace name="G" number="GL 4400" revealNumber />)).toContain("GL 4400")
    expect(html(<WalletFace name="G" number="GL 4400 1234" compact />)).not.toContain("wallet-face-number")
  })

  test("hostile names are escaped", () => {
    const markup = html(<WalletFace name={hostile} subtitle={hostile} number={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

const devices: PickableDevice[] = [
  { id: "pixel", name: "Pixel-ish 6.1″", state: "online" },
  { id: "tab", name: "Tablet 11″", state: "waking", kind: "tablet" },
  { id: "old", name: "Old phone", state: "failed", disabled: true, disabledReason: "Removed from the server" },
]

describe("DevicePicker", () => {
  test("is a labelled radio group with state text, not colour alone", () => {
    const markup = html(<DevicePicker devices={devices} label="Device" value="pixel" onValueChange={noop} />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('aria-label="Device"')
    expect(markup.match(/role="radio"/g)?.length).toBe(3)
    expect(markup.match(/aria-checked="true"/g)?.length).toBe(1)
    expect(markup).toContain("Online")
    expect(markup).toContain("Waking up")
    const reason = /aria-describedby="([^"]+-reason)"/.exec(markup)?.[1]
    expect(reason).toBeDefined()
    expect(markup).toContain(`id="${reason}"`)
    expect(markup).toContain("Removed from the server")
  })

  test("limit caps the list", () => {
    const many = Array.from({ length: 30 }, (_, i): PickableDevice => ({ id: `d${i}`, name: `D${i}`, state: "asleep" }))
    const markup = html(<DevicePicker devices={many} label="Device" limit={5} onShowMore={noop} />)
    expect(markup.match(/role="radio"/g)?.length).toBe(5)
    expect(markup).toContain("25 more")
  })

  test("loading and empty branches", () => {
    expect(html(<DevicePicker devices={[]} label="Device" loading />)).toContain('aria-busy="true"')
    expect(html(<DevicePicker devices={[]} label="Device" />)).toContain("No devices yet")
  })
})

const fields: ActionField[] = [
  { kind: "text", name: "note", label: "Note", required: true },
  { kind: "number", name: "amount", label: "Amount", unit: "€" },
  {
    kind: "select",
    name: "speed",
    label: "Speed",
    options: [
      { value: "slow", label: "Slow" },
      { value: "fast", label: "Fast" },
    ],
  },
  { kind: "switch", name: "notify", label: "Notify me" },
]

describe("ActionForm", () => {
  test("renders a control per field with labels", () => {
    const markup = html(<ActionForm fields={fields} onSubmit={noop} />)
    expect(markup).toContain('<form data-slot="action-form" noValidate=""')
    expect(markup.match(/data-slot="field"/g)?.length).toBe(4)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('role="switch"')
    expect(markup).toContain('inputMode="decimal"')
    expect(markup).toMatch(/<button data-slot="button"[^>]*type="submit"/)
  })

  test("wires errors to their controls", () => {
    const markup = html(<ActionForm fields={fields} errors={{ note: "Write a note" }} onSubmit={noop} />)
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toMatch(/aria-describedby="[^"]*-error"/)
    expect(markup).toContain("Write a note")
  })

  test("form error, submitting and disabled branches", () => {
    expect(html(<ActionForm fields={fields} formError="The app closed" onSubmit={noop} />)).toContain(
      'data-slot="action-form-error"',
    )
    expect(html(<ActionForm fields={fields} submitting onSubmit={noop} />)).toContain('aria-busy="true"')
    const disabled = html(<ActionForm fields={fields} disabled disabledReason="The device is asleep" onSubmit={noop} />)
    expect(disabled).toContain("The device is asleep")
    const reason = /<p id="([^"]+)"[^>]*>The device is asleep/.exec(disabled)?.[1]
    expect(reason).toBeDefined()
    expect(disabled).toContain(`aria-describedby="${reason}"`)
  })

  test("hostile labels and values are escaped", () => {
    const markup = html(
      <ActionForm
        fields={[{ kind: "text", name: "x", label: hostile }]}
        defaultValues={{ x: hostile }}
        onSubmit={noop}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
