import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { cardPaint } from "@popcan/tokens/app-paint"
import { appColors } from "../launcher/tint"
import { appFill, appInkClass } from "./app-fill"
import {
  filterPromoCodes,
  LoyaltyCardFace,
  LoyaltyCardStack,
  OfferArt,
  maxLoyaltyCards,
  maxReceiptLines,
  OfferCard,
  OrderDetail,
  PassView,
  periodPassed,
  PromoCodesPane,
  ReceiptView,
  SubscriptionView,
  TicketView,
  type Offer,
  type PromoCode,
} from "./index"

const html = renderToStaticMarkup
const hex = (digits: string) => `#${digits}`
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>‮evil\u0000"
const matrix = [
  [true, false],
  [false, true],
]

const steps = [
  { id: "a", label: "Ordered" },
  { id: "b", label: "Shipped" },
  { id: "c", label: "Delivered" },
]

const starIcon = <svg />

const count = (markup: string, needle: string) => markup.split(needle).length - 1

const baseOffer: Offer = {
  id: "o1",
  kind: "activate",
  state: "todo",
  title: "Double points",
  badge: "x2",
  text: "Text",
  until: "Sunday",
  icon: null,
  tone: "warn",
  source: "agent",
}

const codes: PromoCode[] = [
  { code: "A", what: "a", appName: "App", color: "green", until: "Sun", state: "active", source: "agent" },
  {
    code: "B",
    what: "b",
    appName: "App",
    color: "green",
    until: "Today",
    daysLeft: 0,
    state: "expiring",
    source: "mcp",
  },
  { code: "C", what: "c", appName: "App", color: "green", until: "Nov 30", state: "used", source: "you" },
]

describe("LoyaltyCardStack", () => {
  const cards = [
    { id: "a", name: "Alpha", kind: "Points", balance: "1" },
    { id: "b", name: "Beta", kind: "Points", balance: "2" },
  ]

  test("is a named radio group with the selected card checked", () => {
    const markup = html(<LoyaltyCardStack cards={cards} selectedId="b" onSelect={noop} label="Cards" />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('aria-label="Cards"')
    expect(count(markup, 'role="radio"')).toBe(2)
    expect(count(markup, 'aria-checked="true"')).toBe(1)
    expect(markup.indexOf('aria-checked="true"')).toBeGreaterThan(markup.indexOf("Alpha"))
  })

  const at = (selectedId?: string) =>
    html(<LoyaltyCardStack cards={cards} selectedId={selectedId} onSelect={noop} />)
      .match(/<button[^>]*>/g)
      ?.map((b) => /class="([^"]*)"/.exec(b)?.[1])

  test("no card covers another, and choosing one moves none", () => {
    expect(at("b")?.join(" ")).not.toMatch(/(^|[\s:])-?m[tby]-/)
    expect(at("b")).toEqual(at())
  })

  test("passes the direction to the group", () => {
    expect(html(<LoyaltyCardStack cards={cards} onSelect={noop} dir="rtl" />)).toContain('dir="rtl"')
  })

  test("caps the number of cards", () => {
    const many = Array.from({ length: maxLoyaltyCards + 5 }, (_, index) => ({
      id: String(index),
      name: `Card ${index}`,
      kind: "Points",
      balance: "1",
    }))
    expect(count(html(<LoyaltyCardStack cards={many} onSelect={noop} />), 'role="radio"')).toBe(maxLoyaltyCards)
  })

  test("renders hostile names as text", () => {
    const markup = html(
      <LoyaltyCardStack cards={[{ id: "x", name: hostile, kind: hostile, balance: hostile }]} onSelect={noop} />,
    )
    expect(markup).not.toContain("<img")
  })
})

describe("OfferCard", () => {
  test.each([
    ["todo", "activate", "Activate"],
    ["activating", "activate", "Activating"],
    ["done", "activate", "Activated"],
    ["later", "activate", "Not yet"],
    ["todo", "code", "Show code"],
    ["todo", "coupon", "Show at till"],
    ["info", "info", "Details"],
  ] as const)("%s %s shows %s", (state, kind, label) => {
    const markup = html(<OfferCard offer={{ ...baseOffer, state, kind }} onActivate={noop} onOpen={noop} />)
    expect(markup).toContain(`>${label}</`)
    expect(markup).toContain(`data-state="${state}"`)
  })

  test("uses a tone token for the art, never a custom property", () => {
    const markup = html(<OfferCard offer={baseOffer} onActivate={noop} onOpen={noop} />)
    expect(markup).toContain("bg-warn")
    expect(markup).not.toContain("--ot")
  })

  test("the status region stays mounted and only its text changes", () => {
    const idle = html(<OfferCard offer={baseOffer} onActivate={noop} onOpen={noop} />)
    expect(idle).toContain('<span role="status" class="sr-only"></span>')
    const busy = html(<OfferCard offer={{ ...baseOffer, state: "activating" }} onActivate={noop} onOpen={noop} />)
    expect(busy).toContain('<span role="status" class="sr-only">Activating</span>')
  })

  test("the open button is described by the offer details and badge", () => {
    const markup = html(<OfferCard offer={baseOffer} onActivate={noop} onOpen={noop} />)
    const id = /aria-describedby="([^"]+)"/.exec(markup)?.[1]
    expect(id).toBeDefined()
    expect(markup).toContain(`id="${id}"`)
    expect(markup).toContain(`<span class="sr-only">${baseOffer.badge}</span>`)
  })

  test("a later offer is muted with token colours, not opacity", () => {
    const markup = html(<OfferCard offer={{ ...baseOffer, state: "later" }} onActivate={noop} onOpen={noop} />)
    expect(markup).not.toContain("opacity-")
    expect(markup).toContain("bg-surface-2")
  })

  test("renders hostile text as text", () => {
    const markup = html(
      <OfferCard
        offer={{ ...baseOffer, title: hostile, text: hostile, badge: hostile, until: hostile }}
        onActivate={noop}
        onOpen={noop}
      />,
    )
    expect(markup).not.toContain("<img")
  })
})

describe("offer images", () => {
  test("an image replaces the tone art and keeps the badge", () => {
    const markup = html(
      <OfferCard
        offer={{ ...baseOffer, icon: <svg data-icon="" />, image: "/media/abc" }}
        onActivate={noop}
        onOpen={noop}
      />,
    )
    expect(markup).toContain('src="/media/abc"')
    expect(markup).toContain('alt=""')
    expect(markup).toContain('referrerPolicy="no-referrer"')
    expect(markup).toContain("data-image")
    expect(markup).not.toContain("data-icon")
    expect(markup).toContain(">x2</span>")
  })

  test("an image keeps its aspect on a neutral background", () => {
    const markup = html(<OfferArt tone="ok" icon={starIcon} badge="x2" image="/media/abc" />)
    expect(markup).toContain("object-contain")
    expect(markup).not.toContain("object-cover")
    expect(markup).toContain(' bg-paper"')
    expect(markup).not.toContain("bg-ok")
  })

  test("without an image the art keeps its icon", () => {
    const markup = html(<OfferArt tone="ok" icon={starIcon} badge="New" />)
    expect(markup).toContain("<svg")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("data-image")
    expect(markup).toContain("bg-ok")
  })

  test("without an image a valid paint fills the art with contrasting ink", () => {
    const dark = html(<OfferArt tone="ok" icon={starIcon} badge="New" paint={hex("0b3d2e")} />)
    expect(dark).toContain("data-paint")
    expect(dark).toContain(`--wf:${hex("0b3d2e")}`)
    expect(dark).toContain("text-app-ink")
    expect(dark).not.toContain("text-app-ink-dark")
    expect(dark).not.toContain("bg-ok")
    const light = html(<OfferArt tone="ok" icon={starIcon} badge="New" paint={hex("f4d35e")} />)
    expect(light).toContain("text-app-ink-dark")
  })

  test("an image or an invalid paint keeps the art's own fill", () => {
    expect(
      html(<OfferArt tone="ok" icon={starIcon} badge="x" image="/media/abc" paint={hex("0b3d2e")} />),
    ).not.toContain("style=")
    const bad = html(<OfferArt tone="ok" icon={starIcon} badge="x" paint="red;background:url(x)" />)
    expect(bad).not.toContain("style=")
    expect(bad).toContain("bg-ok")
  })

  test("an image source is an attribute, never markup", () => {
    const markup = html(<OfferArt tone="ok" icon={null} badge="b" image={hostile} />)
    expect(count(markup, "<img")).toBe(1)
    expect(markup).not.toContain("onerror=alert(1)>")
  })
})

describe("LoyaltyCardFace paint", () => {
  const card = { id: "c", name: "Shop", kind: "Points", balance: "10" }

  test("a paint too light for its ink is moved until the text reads", () => {
    const sky = hex("1c7ed6")
    const ground = cardPaint(sky, "light").ground
    expect(ground).not.toBe(sky)
    expect(html(<LoyaltyCardFace card={{ ...card, paint: sky }} />)).toContain(`--wf:${ground}`)
    expect(html(<OfferArt tone="ok" icon={starIcon} badge="New" paint={sky} />)).toContain(`--wf:${ground}`)
  })

  test("nothing lightens a card under light text or fades its text", () => {
    const markup = html(<LoyaltyCardFace card={{ ...card, color: "orange" }} />)
    expect(markup).not.toContain("var(--color-paper)_18%")
    expect(markup).not.toContain("after:bg-paper")
    expect(markup).not.toContain("opacity-")
    const dark = html(<LoyaltyCardFace card={{ ...card, color: "amber" }} />)
    expect(dark).not.toContain("var(--color-stage)_24%")
  })

  test("a paint colours the face and picks ink for contrast", () => {
    const markup = html(<LoyaltyCardFace card={{ ...card, paint: hex("1b5e20") }} />)
    expect(markup).toContain(`--wf:${hex("1b5e20")}`)
    expect(markup).toContain("data-paint")
    expect(markup).not.toContain("data-tone")
    expect(markup).toContain("text-app-ink")
    expect(html(<LoyaltyCardFace card={{ ...card, paint: hex("ffeb3b") }} />)).toContain("text-app-ink-dark")
  })

  test("a named colour wins over a paint and a bad paint is ignored", () => {
    const named = html(<LoyaltyCardFace card={{ ...card, color: "blue", paint: hex("1b5e20") }} />)
    expect(named).toContain('data-color="blue"')
    expect(named).not.toContain("style=")
    const bad = html(<LoyaltyCardFace card={{ ...card, paint: "url(x)" }} />)
    expect(bad).not.toContain("style=")
    expect(bad).toContain('data-tone="brand"')
  })
})

describe("LoyaltyCardFace codes", () => {
  const card = { id: "c", name: "Shop", kind: "Points", balance: "10", number: "123" }

  test("draws a QR code from modules when there are no bars", () => {
    const markup = html(<LoyaltyCardFace card={card} modules={matrix} />)
    expect(markup).toContain('data-kind="qr"')
  })

  test("bars win over modules", () => {
    const markup = html(<LoyaltyCardFace card={card} bars={[1, 1, 2]} modules={matrix} />)
    expect(markup).toContain('data-kind="barcode"')
    expect(markup).not.toContain('data-kind="qr"')
  })

  test("a compact face draws no code", () => {
    expect(html(<LoyaltyCardFace card={card} modules={matrix} compact />)).not.toContain("widget-code")
  })
})

describe("wallet views", () => {
  test("TicketView caps its fields", () => {
    const fields = Array.from({ length: 6 }, (_, index) => ({ label: `F${index}`, value: String(index) }))
    const markup = html(
      <TicketView
        appName="App"
        color="yellow"
        date="Today"
        headline="19:00"
        title={hostile}
        time="19:00"
        fields={fields}
        modules={matrix}
      />,
    )
    expect(count(markup, "<dt")).toBe(4)
    expect(markup).not.toContain("from-paper")
    expect(markup).toContain("text-app-ink-dark")
    expect(markup).not.toContain("<img")
  })

  test("ReceiptView caps its lines and warns when the return window is short", () => {
    const lines = Array.from({ length: maxReceiptLines + 3 }, (_, index) => ({
      id: String(index),
      name: `Line ${index}`,
      price: "1.00",
    }))
    const markup = html(
      <ReceiptView
        store={hostile}
        date="Dec 3"
        number="R1"
        lines={lines}
        total="€1"
        returnWindow={{ daysLeft: 3, days: 14 }}
      />,
    )
    expect(markup).toContain("+3 more")
    expect(markup).toContain('data-tone="warn"')
    expect(markup).not.toContain("<img")
  })

  test("SubscriptionView hides trial buttons without callbacks", () => {
    const props = {
      name: "Sub",
      price: "€5",
      period: "month" as const,
      nextCharge: "Dec 6",
      daysLeft: 2,
      yearTotal: "€0",
      charges: [],
      trial: { endsOn: "Dec 6", priceAfter: "€5" },
    }
    expect(html(<SubscriptionView {...props} />)).not.toContain("Cancel the trial")
    expect(html(<SubscriptionView {...props} onCancelTrial={noop} />)).toContain("Cancel the trial")
  })

  test("periodPassed stays inside the cycle", () => {
    expect(periodPassed(2, "month")).toBe(28)
    expect(periodPassed(400, "year")).toBe(0)
    expect(periodPassed(-3, "month")).toBe(30)
    expect(periodPassed(Number.NaN, "month")).toBe(0)
  })

  test("OrderDetail shows a revealed locker code instead of the mask", () => {
    const props = {
      title: "Order",
      steps,
      current: 1,
      eta: "Sat",
      items: [],
      total: "€1",
    }
    const hidden = html(
      <OrderDetail {...props} locker={{ number: "14", modules: matrix, daysLeft: 2, days: 3 }} onRevealCode={noop} />,
    )
    expect(hidden).toContain("Code hidden")
    const shown = html(
      <OrderDetail {...props} locker={{ number: "14", modules: matrix, code: "4821", daysLeft: 2, days: 3 }} />,
    )
    expect(shown).toContain("4821")
    expect(shown).not.toContain("Code hidden")
    expect(shown).not.toContain(">Reveal<")
  })

  test("PassView renders hostile text as text", () => {
    expect(
      html(<PassView name={hostile} value={hostile} detail={hostile} fields={[{ label: hostile, value: hostile }]} />),
    ).not.toContain("<img")
  })
})

describe("PromoCodesPane", () => {
  test("filterPromoCodes keeps expiring codes among active ones", () => {
    expect(filterPromoCodes(codes, "active").map((code) => code.code)).toEqual(["A", "B"])
    expect(filterPromoCodes(codes, "used").map((code) => code.code)).toEqual(["C"])
    expect(filterPromoCodes(codes, "all")).toHaveLength(3)
  })

  test("filterPromoCodes keeps the first of repeated codes", () => {
    expect(filterPromoCodes([...codes, { ...codes[2], code: "A" } as PromoCode], "all")).toHaveLength(3)
  })

  test("marks the selected code and says when it expires", () => {
    const markup = html(<PromoCodesPane codes={codes} selectedCode="B" onSelect={noop} onCopy={noop} />)
    expect(count(markup, 'aria-current="true"')).toBe(1)
    expect(markup).not.toContain('aria-pressed="')
    expect(markup).toContain("Expires today")
    expect(markup).not.toContain(">C<")
  })

  test("use is disabled for a used or missing selection", () => {
    const used = html(
      <PromoCodesPane
        codes={codes}
        selectedCode="C"
        defaultFilter="all"
        onSelect={noop}
        onCopy={noop}
        onCheckout={noop}
      />,
    )
    expect(used).toMatch(/<button[^>]*disabled=""[^>]*>.*Use at checkout/)
    const none = html(<PromoCodesPane codes={codes} onSelect={noop} onCopy={noop} onCheckout={noop} />)
    expect(none).toMatch(/<button[^>]*disabled=""[^>]*>.*Use at checkout/)
  })

  test("use is disabled when the filter hides the selected code", () => {
    const hidden = html(
      <PromoCodesPane
        codes={[...codes, { ...codes[0], code: "D" } as PromoCode]}
        selectedCode="C"
        defaultFilter="active"
        onSelect={noop}
        onCopy={noop}
        onCheckout={noop}
      />,
    )
    expect(hidden).toMatch(/<button[^>]*disabled=""[^>]*>.*Use at checkout/)
  })

  test("a used code is muted with token colours, not opacity", () => {
    const markup = html(<PromoCodesPane codes={codes} defaultFilter="used" onSelect={noop} onCopy={noop} />)
    const item = /<li[^>]*data-slot="promo-code"[^>]*>/.exec(markup)?.[0] ?? ""
    expect(item).toContain("bg-surface-2")
    expect(item).not.toContain("opacity-")
  })

  test("renders hostile codes as text", () => {
    const markup = html(
      <PromoCodesPane
        codes={[{ ...codes[0], code: hostile, what: hostile, appName: hostile, found: hostile } as PromoCode]}
        onSelect={noop}
        onCopy={noop}
      />,
    )
    expect(markup).not.toContain("<img")
  })
})

test("every app colour has a fill and an ink", () => {
  for (const color of appColors) {
    expect(appFill[color]).toBe(`bg-app-${color}`)
    expect(appInkClass(color)).toMatch(/^text-app-ink/)
  }
})
