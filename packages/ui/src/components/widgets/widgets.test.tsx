import { describe, expect, test } from "bun:test"
import { appInks, appPaints, cardPaint } from "@popcan/tokens/app-paint"
import { contrast } from "@popcan/tokens/contrast"
import { codeColors, sampleOwnColors } from "@popcan/tokens/widget-samples"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { appColors, appInk, paintInk } from "../launcher/tint"
import { ActionForm } from "./action-form"
import type { ActionField } from "./action-form-values"
import { DevicePicker, type PickableDevice } from "./device-picker"
import { WalletFace, WalletStamps } from "./wallet-face"
import {
  WidgetButton,
  WidgetCard,
  WidgetDivider,
  WidgetImage,
  WidgetList,
  WidgetPicture,
  WidgetProgress,
  WidgetRow,
  WidgetStat,
  WidgetText,
  WidgetTier,
  WidgetUpdated,
} from "./widget-card"
import { AddWidgetTile } from "./add-widget-tile"
import { widgetAccentColors, type WidgetColor } from "./flat"
import { WidgetChart } from "./widget-chart"
import { WidgetLookMenu } from "./widget-look-menu"
import { WidgetCode } from "./widget-code"
import { WidgetDeviceDots, WidgetIconStack, WidgetMiniBars, WidgetSummary } from "./widget-summary"
import { WidgetCaption, WidgetCta, WidgetGallery, WidgetRing, WidgetShortcuts } from "./widget-tiles"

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

const paintOf = (color: WidgetColor) => {
  const markup = html(<WidgetCard title="T" flat={color} />)
  const [, ground = ""] = /--wa-bg:(#[0-9a-f]{6})/.exec(markup) ?? []
  const [, panel = ""] = /--wa-panel:(#[0-9a-f]{6})/.exec(markup) ?? []
  const ink = markup.includes("[--wa-ink:var(--color-app-ink-dark)]") ? appInks.dark : appInks.light
  return { ground, panel, ink }
}

const loneIcon = <svg data-icon="" />

describe("a flat WidgetCard", () => {
  test("text reads at 4.5:1 on the ground and on the panel of every colour", () => {
    for (const color of [
      ...appColors,
      ...sampleOwnColors,
      codeColors.paper as WidgetColor,
      codeColors.ink as WidgetColor,
    ]) {
      const { ground, panel, ink } = paintOf(color)
      expect(contrast(ground, ink)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(panel, ink)).toBeGreaterThanOrEqual(4.5)
    }
  })

  test("a named colour stays as it is", () => {
    for (const color of appColors) expect(paintOf(color).ground).toBe(appPaints[color])
    expect(Object.values(widgetAccentColors).every((color) => color in appPaints)).toBe(true)
  })

  test("every text of the card uses its ink, also where the tone would fade it", () => {
    const markup = html(<WidgetCard title="T" flat="green" tone="solid" accent="agent" />)
    expect(markup).toContain("[--wa-muted:var(--wa-ink)]")
    expect(markup).toContain("[--wa-title:var(--wa-ink)]")
    expect(markup).toContain('data-tone="flat"')
    expect(markup).not.toContain("gradient")
    expect(markup).not.toContain("--color-agent")
    expect(markup).not.toContain("shadow-tile")
    expect(markup).toContain("rounded-widget")
    expect(markup).not.toContain("rounded-3xl")
    expect(markup).toContain("[&amp;_:focus-visible]:outline-(--wa-ink)!")
    expect(markup).toContain("[&amp;_:focus-visible]:outline-2!")
    const ring = html(<WidgetProgress value={59} valueText="59" suffix="%" label="Used" />)
    expect(ring).toContain("group-data-flat/widget:opacity-100")
  })

  test("no small icon stands on the card, and the maker is still read", () => {
    const markup = html(<WidgetCard title="T" flat="green" icon={loneIcon} maker="Built-in agent" updated="14:03" />)
    expect(markup).not.toContain("data-icon")
    expect(markup).not.toContain("widget-card-maker")
    expect(markup).toContain('<span class="sr-only">Made by Built-in agent, updated 14:03</span>')
    expect(html(<WidgetCard title="T" icon={loneIcon} maker="Built-in agent" />)).toContain("widget-card-maker")
  })

  test("a colour that is none leaves the card as it was", () => {
    const plain = html(<WidgetCard title="T" />)
    for (const color of ["constructor", "__proto__", "url(x)", "#12", "red;background:url(x)"])
      expect(html(<WidgetCard title="T" flat={color as WidgetColor} />)).toBe(plain)
  })

  test("a picture runs to the edges of the card and says what it shows", () => {
    const markup = html(<WidgetPicture label="Steps per hour">bars</WidgetPicture>)
    expect(markup).toContain('role="img" aria-label="Steps per hour"')
    expect(markup).toContain("-mx-3.5 mt-auto -mb-3.5")
    expect(html(<WidgetPicture>words</WidgetPicture>)).not.toContain("role=")
  })
})

const budgetRing = <WidgetProgress variant="mini" value={59} label="Monthly budget used" />

describe("usage tiles", () => {
  test("a tile card is tall, spaced and keeps its header text-label", () => {
    const markup = html(
      <WidgetCard title="Monthly budget" tone="tint" accent="primary" tile>
        <WidgetStat variant="tile" value="59%" caption="$14.82 of $25.00" aside={budgetRing} />
      </WidgetCard>,
    )
    expect(markup).toContain('data-tile="true"')
    expect(markup).toContain("min-h-29.5 justify-between")
    expect(markup).toContain("p-3.5")
    expect(markup).toMatch(/data-slot="widget-card-header" class="[^"]*text-label/)
    expect(markup).toContain('data-variant="tile"')
    expect(markup).toContain("text-[1.875rem]")
    expect(markup).toContain('data-slot="widget-stat-aside"')
    expect(markup.indexOf("59%")).toBeLessThan(markup.indexOf('data-slot="widget-stat-aside"'))
  })

  test("the mini ring is a 32px meter with clamped values", () => {
    const mini = html(<WidgetProgress variant="mini" value={140} label="Budget" valueText="140%" />)
    expect(mini).toContain('data-slot="widget-progress"')
    expect(mini).toContain('data-variant="mini"')
    expect(mini).toContain('role="meter"')
    expect(mini).toContain('aria-label="Budget"')
    expect(mini).toContain('aria-valuenow="100"')
    expect(mini).toContain('aria-valuetext="140%"')
    expect(mini).toContain("size-8")
    expect(mini).not.toContain("<svg")
    expect(html(<WidgetProgress variant="mini" value={Number.NaN} max={0} label="L" />)).toContain('aria-valuemax="0"')
  })

  test("the plain stat keeps the 34px widget value and no aside", () => {
    const markup = html(<WidgetStat value="18,450" />)
    expect(markup).toContain('data-variant="widget"')
    expect(markup).toContain("text-[2.125rem]")
    expect(markup).not.toContain("widget-stat-aside")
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

function tileOf(markup: string, ground: string): string {
  const [, over = "", share = "0"] = /place-items-center[^"]* bg-(stage|paper)\/(\d+)/.exec(markup) ?? []
  const top = over === "stage" ? 0x1c : 0xff
  const mixed = [1, 3, 5].map((at) => {
    const under = Number.parseInt(ground.slice(at, at + 2), 16)
    return Math.round(under + ((top - under) * Number(share)) / 100)
      .toString(16)
      .padStart(2, "0")
  })
  return over ? `#${mixed.join("")}` : "none"
}

describe("WalletFace", () => {
  test("the first letter in the logo tile reaches 4.5:1 on every card colour", () => {
    const bad = appColors.filter(
      (color) =>
        !(
          contrast(tileOf(html(<WalletFace name="G" color={color} />), appPaints[color]), appInks[appInk(color)]) >= 4.5
        ),
    )
    expect(bad).toEqual([])
    const steps = ["00", "33", "66", "99", "cc", "ff"]
    const paints = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)))
    const unread = paints.filter((paint) => {
      const ink = paintInk(paint)
      const tile = tileOf(html(<WalletFace name="G" paint={paint} />), cardPaint(paint, ink).ground)
      return !(contrast(tile, appInks[ink]) >= 4.5)
    })
    expect(unread).toEqual([])
    expect(html(<WalletFace name="G" tone="agent" />)).toMatch(/place-items-center[^"]* bg-\(--wf\)/)
  })

  test("masks the number and names it for screen readers", () => {
    const markup = html(<WalletFace name="Greenleaf" number="GL 4400 1234 5678" tone="agent" />)
    expect(markup).toContain('data-slot="wallet-face"')
    expect(markup).toContain("--color-agent")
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
  { id: "phone", name: "Phone 6.1″", state: "online" },
  { id: "tab", name: "Tablet 11″", state: "waking", kind: "tablet" },
  { id: "old", name: "Old phone", state: "failed", disabled: true, disabledReason: "Removed from the server" },
]

describe("DevicePicker", () => {
  test("is a labelled radio group with state text, not colour alone", () => {
    const markup = html(<DevicePicker devices={devices} label="Device" value="phone" onValueChange={noop} />)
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

const menuButton = <button type="button">M</button>
const asideText = <span>Primary</span>

describe("WidgetCard corner", () => {
  test("maker mark is named and the menu hides until hover unless shown", () => {
    const markup = html(<WidgetCard title="T" maker="Built-in agent" updated="14:03" menu={menuButton} />)
    expect(markup).toContain('aria-label="Made by Built-in agent, updated 14:03"')
    expect(markup).toContain('data-slot="widget-card-menu-button"')
    expect(markup).not.toContain('data-shown="true"')
    expect(html(<WidgetCard title="T" menu="m" menuShown />)).toContain('data-shown="true"')
  })

  test("flush drops padding and surface, aside renders in the header", () => {
    const markup = html(<WidgetCard title="T" flush aside={asideText} mono />)
    expect(markup).toContain("p-0")
    expect(markup).toContain("bg-transparent")
    expect(markup).toContain("Primary")
    expect(markup).toContain("font-mono")
  })
})

describe("tiles", () => {
  test("cta is a real button with its label", () => {
    const markup = html(<WidgetCta icon="i" text="Scan the QR" action="Scan" onAction={noop} />)
    expect(markup).toMatch(/<button type="button"/)
    expect(markup).toContain("Scan the QR")
  })

  test("shortcuts cap at maxItems and gallery names failed shots", () => {
    const items = Array.from({ length: 9 }, (_, i) => ({ id: `s${i}`, label: `S${i}`, icon: "i" }))
    expect(html(<WidgetShortcuts items={items} />).match(/<button/g)?.length).toBe(4)
    const gallery = html(<WidgetGallery items={[{ id: "g", label: "Cart", failed: true }]} failedLabel="Failed" />)
    expect(gallery).toContain('aria-label="Cart, Failed"')
    expect(html(<WidgetGallery items={[]} />)).not.toContain("<button")
  })

  test("ring clamps its share and caption escapes hostile text", () => {
    expect(html(<WidgetRing value={150} label="Steps" />)).toContain("--p:100")
    expect(html(<WidgetRing value={Number.NaN} label="Steps" />)).toContain("--p:0")
    const caption = html(<WidgetCaption title={hostile} detail={hostile} />)
    expect(caption).not.toContain("<script")
  })
})

describe("summary", () => {
  test("summary is a button and flags a bad caption", () => {
    const markup = html(<WidgetSummary title="Tasks" value="14" caption="1 failed" captionTone="danger" />)
    expect(markup).toMatch(/<button data-slot="widget-summary"[^>]*type="button"/)
    expect(markup).toContain("text-danger")
  })

  test("mini bars mark the alert bar and cap their count", () => {
    const markup = html(<WidgetMiniBars values={Array.from({ length: 60 }, (_, i) => i + 1)} alert={2} label="Runs" />)
    expect(markup.match(/<i /g)?.length).toBe(24)
    expect(markup.match(/bg-danger/g)?.length).toBe(1)
    expect(html(<WidgetMiniBars values={[]} label="Runs" />)).not.toContain("<i ")
  })

  test("device dots name each device and icon stack caps", () => {
    const dots = html(<WidgetDeviceDots devices={[{ id: "a", label: "Phone, online", icon: "p", on: true }]} />)
    expect(dots).toContain('aria-label="Phone, online"')
    const icons = Array.from({ length: 9 }, (_, i) => ({ id: `i${i}`, icon: "x" }))
    expect(html(<WidgetIconStack icons={icons} max={3} />).match(/<span class/g)?.length).toBe(3)
  })
})

describe("WalletStamps", () => {
  test("clamps stamps and fills the earned ones", () => {
    const markup = html(<WalletStamps have={7} of={10} label="7 of 10 stamps" />)
    expect(markup.match(/<i /g)?.length).toBe(10)
    expect(markup.match(/data-on/g)?.length).toBe(7)
    expect(html(<WalletStamps have={99} of={500} label="L" />).match(/<i /g)?.length).toBe(20)
    expect(html(<WalletStamps have={Number.NaN} of={-3} label="L" />)).not.toContain("<i ")
  })

  test("app colour sets the face colour", () => {
    const markup = html(<WalletFace name="Greenleaf" color="green" />)
    expect(markup).toContain('data-color="green"')
    expect(markup).toContain("--color-app-green")
    expect(html(<WalletFace name="Gold" color="yellow" />)).toContain("text-app-ink-dark")
  })
})

describe("WidgetChart stacked-bar", () => {
  const series = [
    { id: "opus", label: "Opus", tone: "primary" as const, values: [1, 2, 3] },
    { id: "sonnet", label: "Sonnet", tone: "agent" as const, values: [1, 0] },
  ]

  test("draws hidden columns and an accessible data table", () => {
    const markup = html(
      <WidgetChart
        kind="stacked-bar"
        series={series}
        labels={["Mon", "Tue", "Wed"]}
        label="Spend per day"
        format={(v) => `$${v}`}
        startLabel="Monday"
        endLabel="Today"
      />,
    )
    expect(markup).toContain('data-kind="stacked-bar"')
    expect(markup).toMatch(/aria-hidden="true" data-slot="widget-chart-bars"/)
    expect(markup).toContain('data-slot="widget-chart-table"')
    expect(markup).toContain("<caption>Spend per day</caption>")
    expect(markup).toContain('<th scope="col">Opus</th>')
    expect(markup).toContain('<th scope="row">Wed</th><td>$3</td><td>$0</td><td>$3</td>')
    expect(markup).toContain('title="Tue · $2"')
    expect(markup).toContain("bg-primary")
    expect(markup).toContain("Monday")
    expect(markup.match(/<tr>/g)?.length).toBe(4)
  })

  test("empty, all-zero and missing series show the empty text", () => {
    for (const s of [[], [{ id: "a", label: "A", values: [0, 0] }]]) {
      const markup = html(<WidgetChart kind="stacked-bar" series={s} label="Spend" empty="Nothing yet" />)
      expect(markup).toContain("Nothing yet")
      expect(markup).toContain('<span class="sr-only">Spend: </span>')
      expect(markup).not.toContain("<table")
      expect(markup).not.toContain("widget-chart-legend")
    }
    expect(html(<WidgetChart kind="stacked-bar" label="Spend" />)).toContain("No data")
  })

  test("a visible legend names every series by default and can be turned off", () => {
    const markup = html(<WidgetChart kind="stacked-bar" series={series} label="Spend" />)
    expect(markup).toContain('data-slot="widget-chart-legend"')
    expect(markup).toContain('title="Opus">Opus</span>')
    expect(markup).toContain('title="Sonnet">Sonnet</span>')
    expect(html(<WidgetChart kind="stacked-bar" series={series} label="Spend" legend={false} />)).not.toContain(
      "widget-chart-legend",
    )
  })

  test("bars without labels are numbered and hostile labels stay text", () => {
    const markup = html(
      <WidgetChart kind="stacked-bar" series={[{ id: "x", label: hostile, values: [1, 1] }]} label={hostile} />,
    )
    expect(markup).toContain('<th scope="row">2</th>')
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

const inboxLink = <a href="/inbox">Open Inbox</a>

describe("WidgetCard footer", () => {
  test("renders below the body only when given", () => {
    expect(html(<WidgetCard title="Needs you" footer={inboxLink} />)).toContain('data-slot="widget-card-footer"')
    expect(html(<WidgetCard title="Needs you" />)).not.toContain("widget-card-footer")
  })
})

describe("AddWidgetTile", () => {
  test("is a button with a decorative icon and its label", () => {
    const markup = html(<AddWidgetTile label={hostile} onClick={noop} />)
    expect(markup).toContain('data-slot="add-widget-tile"')
    expect(markup).toContain('type="button"')
    expect(markup).toContain('dir="auto"')
    expect(markup).not.toContain("<img")
  })
})

describe("WidgetLookMenu", () => {
  test("names its trigger after the widget", () => {
    const markup = html(
      <WidgetLookMenu title="Points" size="m" tone="tint" onSizeChange={noop} onToneChange={noop} onRemove={noop} />,
    )
    expect(markup).toContain('aria-label="Menu for Points"')
    expect(markup).toContain('data-slot="widget-look-menu"')
  })
})
