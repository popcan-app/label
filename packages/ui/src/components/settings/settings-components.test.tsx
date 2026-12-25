import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { CapabilityPicker } from "./capability-picker"
import { PasskeyList } from "./passkey-list"
import { PasswordForm } from "./password-form"
import type { CapabilityDef } from "./settings"
import {
  SettingsAction,
  SettingsGroup,
  SettingsIcon,
  SettingsLayout,
  SettingsNote,
  SettingsRow,
} from "./settings-layout"
import { UsageMeter } from "./usage-meter"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const glyph = <svg />
const phoneGlyph = <svg data-testid="phone" />
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(2)</script>"
const now = Date.UTC(2026, 11, 4, 12)
function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
}

const catalog: CapabilityDef[] = [
  { id: "screen", label: "See screens", group: "devices", description: "Screenshots and the element tree" },
  { id: "input", label: "Act", group: "devices", risky: true },
  { id: "skills.run", label: "Run skills", group: "skills" },
  { id: "vault.read", label: "Read vault", group: "vault", risky: true },
]

describe("SettingsLayout", () => {
  const sections = [
    { id: "general", label: "General" },
    { id: "access", label: "API and MCP access", group: "Access" },
    { id: "security", label: "Sign-in", group: "Access" },
  ]

  test("nav is a source list with the current section and a labelled content column", () => {
    const markup = html(
      <SettingsLayout sections={sections} value="access" onValueChange={noop}>
        <SettingsGroup title="Tokens">
          <SettingsRow label="Lifetime" description="Longest a token may live" />
        </SettingsGroup>
      </SettingsLayout>,
    )
    expect(markup).toMatch(/^<div data-slot="settings-layout"/)
    expect(markup).toContain('<nav data-slot="source-list" aria-label="Settings sections"')
    expect(markup.match(/aria-current="page"/g)?.length).toBe(1)
    expect(markup).toMatch(/aria-current="page"[^>]*>.*?API and MCP access/)
    const heading = markup.match(/<h2 id="([^"]+)"/)?.[1]
    expect(heading).toBeTruthy()
    expect(markup).toContain(`<section data-slot="settings-layout-content" aria-labelledby="${heading}"`)
    expect(markup.match(/data-slot="source-list-group"/g)?.length).toBe(2)
    expect(markup).toContain('data-slot="settings-group"')
    expect(markup).toContain('data-slot="settings-row"')
  })

  test("shows the empty nav text when nothing matches", () => {
    const markup = html(<SettingsLayout sections={[]} value="x" onValueChange={noop} emptyNav="No settings match" />)
    expect(markup).toContain('data-slot="settings-layout-empty"')
    expect(markup).toContain("No settings match")
    expect(markup).not.toContain("source-list")
  })
})

describe("Settings parts", () => {
  test("nav icons sit in tinted squares and links render after the sections", () => {
    const markup = html(
      <SettingsLayout
        sections={[{ id: "danger", label: "Export and reset", icon: glyph, iconTone: "danger" }]}
        value="danger"
        onValueChange={noop}
        links={[{ id: "agent", label: "Agent and models", icon: glyph }]}
        onLinkClick={noop}
      />,
    )
    expect(markup).toContain('data-slot="settings-icon" data-tone="danger"')
    expect(markup).toContain('<nav data-slot="source-list" aria-label="Elsewhere"')
    expect(markup.indexOf("Export and reset")).toBeLessThan(markup.indexOf("Agent and models"))
    expect(markup.match(/aria-current="page"/g)?.length).toBe(1)
  })

  test("a row with an icon is an item that truncates its label", () => {
    const item = html(<SettingsRow icon={glyph} iconTone="agent" label="Audit log" description="41,208 entries" />)
    expect(item).toContain('data-item="true"')
    expect(item).toContain('data-tone="agent"')
    expect(item).toContain('title="Audit log"')
    expect(item).toContain("truncate")
    const row = html(<SettingsRow label="Name" />)
    expect(row).not.toContain("data-item")
    expect(row).not.toContain("settings-icon")
  })

  test("action rows, notes and icons render their parts", () => {
    expect(html(<SettingsAction hint="Run one command">x</SettingsAction>)).toContain("Run one command")
    expect(html(<SettingsNote icon={glyph}>Kept local</SettingsNote>)).toContain('data-slot="settings-note"')
    expect(html(<SettingsIcon size="lg" tone="ok" />)).toContain("size-11")
  })
})

describe("CapabilityPicker", () => {
  test("groups capabilities and marks risky ones with text", () => {
    const markup = html(<CapabilityPicker label="Capabilities" capabilities={catalog} value={["input", "screen"]} />)
    expect(markup).toMatch(/^<fieldset data-slot="capability-picker"/)
    expect(markup.match(/data-slot="capability-picker-group"/g)?.length).toBe(3)
    expect(markup.match(/data-risky="true"/g)?.length).toBe(4)
    expect(markup.match(/>Risky</g)?.length).toBe(2)
    expect(markup).toMatch(
      /aria-label="All of devices"[^>]*aria-checked="true"|aria-checked="true"[^>]*aria-label="All of devices"/,
    )
    expect(markup).toContain('data-slot="capability-picker-risky"')
    expect(markup).toContain("1 risky capability chosen: Act")
  })

  test("partial group is indeterminate, no risky summary when none chosen", () => {
    const markup = html(<CapabilityPicker label="Capabilities" capabilities={catalog} value={["screen"]} />)
    expect(markup).toContain('aria-checked="mixed"')
    expect(markup).not.toContain('data-slot="capability-picker-risky"')
  })

  test("group labels resolve even when group ids hold spaces", () => {
    const spaced: CapabilityDef[] = [{ id: "a", label: "A", group: "two words" }]
    const markup = html(<CapabilityPicker label="Capabilities" capabilities={spaced} />)
    const ref = markup.match(/role="group" aria-labelledby="([^"]+)"/)?.[1] ?? ""
    expect(ref).not.toContain(" ")
    expect(markup).toContain(`id="${ref}"`)
  })

  test("error is linked and empty catalogs say so", () => {
    const markup = html(<CapabilityPicker label="Capabilities" capabilities={[]} error="Choose one" />)
    const id = markup.match(/aria-describedby="([^"]+)"/)?.[1]
    expect(markup).toContain(`id="${id}" data-slot="capability-picker-error"`)
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain('data-slot="capability-picker-empty"')
  })
})

describe("UsageMeter", () => {
  test("shows spend against budget with tone by threshold", () => {
    const markup = html(<UsageMeter label="This month" spent={14.82} budget={25} />)
    expect(markup).toContain("$14.82 of $25.00")
    expect(markup).toContain(">59%<")
    expect(markup).toContain('role="meter"')
    expect(markup).toContain('data-tone="agent"')
    expect(html(<UsageMeter label="Today" spent={1.8} budget={2} />)).toContain('data-tone="warn"')
  })

  test("over budget says so in text", () => {
    const markup = html(<UsageMeter label="Today" spent={2.4} budget={2} />)
    expect(markup).toContain('data-tone="danger"')
    expect(markup).toContain("Limit reached")
    expect(markup).toContain(">120%<")
  })

  test("no budget hides the meter, hostile numbers stay finite", () => {
    const markup = html(<UsageMeter label="All time" spent={Number.NaN} budget={null} />)
    expect(markup).not.toContain('role="meter"')
    expect(markup).toContain("$0.00 spent · no limit")
    expect(html(<UsageMeter label="x" spent={5} budget={-1} />)).not.toContain('role="meter"')
  })
})

describe("PasskeyList", () => {
  const passkeys = [
    {
      id: "p1",
      name: "Laptop fingerprint",
      createdAt: Date.UTC(2026, 10, 2),
      lastUsedAt: now - 3 * 3_600_000,
      current: true,
    },
    { id: "p2", name: "Phone passkey", createdAt: Date.UTC(2026, 10, 2), lastUsedAt: null },
  ]

  test("lists passkeys with deterministic dates", () => {
    const markup = html(<PasskeyList passkeys={passkeys} now={now} onRemove={noop} onAdd={noop} />)
    expect(markup.match(/data-slot="passkey-list-item"/g)?.length).toBe(2)
    expect(markup).toContain("Added Nov 2, 2026 · used 3 h ago")
    expect(markup).toContain("never used")
    expect(markup).toContain(">This device<")
    expect(markup).toContain("Add a passkey")
    expect(markup.match(/data-slot="settings-icon" data-tone="warn"/g)?.length).toBe(2)
  })

  test("a passkey can carry its own icon", () => {
    const markup = html(<PasskeyList passkeys={[{ ...passkeys[1]!, icon: phoneGlyph }]} now={now} />)
    expect(markup).toContain('data-testid="phone"')
  })

  test("the only passkey cannot be removed and says why", () => {
    const markup = html(<PasskeyList passkeys={passkeys.slice(0, 1)} now={now} onRemove={noop} />)
    expect(markup).toContain('data-slot="passkey-list-last"')
    expect(markup).toMatch(
      /data-slot="inline-confirm-trigger"[^>]*disabled=""|disabled=""[^>]*data-slot="inline-confirm-trigger"/,
    )
  })

  test("empty and capped", () => {
    expect(html(<PasskeyList passkeys={[]} now={now} />)).toContain('data-slot="empty"')
    const many = Array.from({ length: 8 }, (_, index) => ({ id: `p${index}`, name: `Key ${index}`, createdAt: now }))
    expect(html(<PasskeyList passkeys={many} now={now} maxItems={3} />)).toContain("5 more passkeys are not shown")
  })
})

describe("PasswordForm", () => {
  test("has password inputs with autocomplete hints", () => {
    const markup = html(<PasswordForm onSubmit={noop} />)
    expect(markup.match(/type="password"/g)?.length).toBe(3)
    expect(markup).toContain('autoComplete="current-password"')
    expect(markup.match(/autoComplete="new-password"/g)?.length).toBe(2)
    expect(markup).toContain("At least 12 characters")
  })

  test("current can be skipped, errors and success render", () => {
    const markup = html(<PasswordForm onSubmit={noop} requireCurrent={false} errors={{ form: "Too many tries" }} />)
    expect(markup.match(/type="password"/g)?.length).toBe(2)
    expect(markup).toContain('data-slot="password-form-error"')
    expect(html(<PasswordForm onSubmit={noop} success="Password changed" />)).toContain(
      'data-slot="password-form-success"',
    )
  })
})

describe("Hostile text", () => {
  test("names, labels and values are escaped everywhere", () => {
    const evil: CapabilityDef[] = [{ id: hostile, label: hostile, group: hostile, description: hostile, risky: true }]
    const markup = html(
      <>
        <SettingsLayout sections={[{ id: "a", label: hostile, group: hostile }]} value="a" onValueChange={noop} />

        <CapabilityPicker label={hostile} capabilities={evil} value={[hostile]} />

        <PasskeyList passkeys={[{ id: "x", name: hostile, createdAt: now }]} now={now} />
        <SettingsRow icon={glyph} label={hostile} description={hostile} />
        <SettingsAction hint={hostile} />
        <SettingsNote>{hostile}</SettingsNote>
        <UsageMeter label={hostile} spent={1} budget={2} note={hostile} />
      </>,
    )
    expectEscaped(markup)
  })
})
