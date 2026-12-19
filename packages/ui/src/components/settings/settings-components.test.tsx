import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AiProviderForm } from "./ai-provider-form"
import { CapabilityPicker } from "./capability-picker"
import { DeviceScopePicker } from "./device-scope-picker"
import { McpEndpoint } from "./mcp-endpoint"
import { NewToken } from "./new-token"
import { PasskeyList } from "./passkey-list"
import { PasswordForm } from "./password-form"
import { PushSettings } from "./push-settings"
import { ServerFacts } from "./server-facts"
import type { CapabilityDef } from "./settings"
import {
  SettingsAction,
  SettingsGroup,
  SettingsIcon,
  SettingsLayout,
  SettingsNote,
  SettingsRow,
} from "./settings-layout"
import { TokenList } from "./token-list"
import { UsageMeter } from "./usage-meter"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const glyph = <svg />
const phoneGlyph = <svg data-testid="phone" />
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(2)</script>"
const now = Date.UTC(2026, 11, 4, 12)
const minute = 60_000
const day = 86_400_000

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

const devices = [
  { id: "d1", name: "Work phone" },
  { id: "d2", name: "Tablet", description: "Asleep" },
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

describe("ServerFacts", () => {
  test("renders facts, loading and error branches", () => {
    const facts = [{ label: "Version", value: "2026.12.1" }]
    expect(html(<ServerFacts name="Home lab" facts={facts} />)).toContain('data-slot="key-value-grid"')
    expect(html(<ServerFacts facts={facts} loading />)).toContain('data-slot="server-facts-loading"')
    expect(html(<ServerFacts facts={facts} error="Server unreachable" />)).toContain('role="alert"')
  })

  test("caps the number of facts", () => {
    const facts = Array.from({ length: 50 }, (_, index) => ({ label: `F${index}`, value: index }))
    expect(html(<ServerFacts facts={facts} maxFacts={5} />).match(/data-slot="key-value-grid-item"/g)?.length).toBe(5)
  })
})

describe("McpEndpoint", () => {
  test("shows the url in a copy field and snippets in tabs", () => {
    const markup = html(
      <McpEndpoint
        url="https://popcan.example.com/mcp"
        onCopyUrl={noop}
        snippets={[
          { id: "desktop", label: "Desktop", code: '{ "url": "https://popcan.example.com/mcp" }' },
          { id: "cli", label: "CLI", code: "mcp add popcan https://popcan.example.com/mcp" },
        ]}
      />,
    )
    expect(markup).toMatch(/^<section data-slot="mcp-endpoint"/)
    expect(markup).toContain('data-slot="copy-field"')
    expect(markup).toContain('value="https://popcan.example.com/mcp"')
    expect(markup.match(/role="tab"/g)?.length).toBe(2)
    expect(markup).toContain("<pre")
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

describe("DeviceScopePicker", () => {
  test("all devices hides the list", () => {
    const markup = html(<DeviceScopePicker label="Devices" devices={devices} value={{ mode: "all" }} />)
    expect(markup).toContain('data-mode="all"')
    expect(markup).not.toContain('data-slot="device-scope-picker-list"')
  })

  test("chosen devices shows checkboxes and caps the list", () => {
    const many = Array.from({ length: 10 }, (_, index) => ({ id: `d${index}`, name: `Device ${index}` }))
    const markup = html(
      <DeviceScopePicker label="Devices" devices={many} value={{ mode: "some", ids: ["d1"] }} maxItems={3} />,
    )
    expect(markup).toContain('data-slot="device-scope-picker-list"')
    expect(markup.match(/role="checkbox"/g)?.length).toBe(3)
    expect(markup.match(/role="checkbox" aria-checked="true"/g)?.length).toBe(1)
    expect(markup).toContain("7 more devices are not shown")
  })
})

const newTokenButton = <button type="button">New token</button>

describe("TokenList", () => {
  const tokens = [
    {
      id: "t1",
      name: "home-automation",
      hint: "pk_…7f3a",
      capabilities: ["screen", "input", "unknown.cap"],
      scope: "All devices",
      lastUsedAt: now - 5 * minute,
      expiresAt: now + 21 * day,
    },
    { id: "t2", name: "backup-check", capabilities: ["skills.run"], lastUsedAt: null, expiresAt: now - day },
  ]

  test("lists tokens with risky pills marked in text, last use and expiry", () => {
    const markup = html(<TokenList tokens={tokens} capabilities={catalog} now={now} onRevoke={noop} />)
    expect(markup).toMatch(/^<section role="group" data-slot="token-list" aria-label="Tokens"/)
    expect(markup.match(/data-slot="token-list-item"/g)?.length).toBe(2)
    expect(markup.match(/data-risky="true"/g)?.length).toBe(2)
    expect(markup.match(/· risky</g)?.length).toBe(2)
    expect(markup).toContain("Last used 5 min ago")
    expect(markup).toContain("Never used")
    expect(markup).toContain("Expires in 21 d")
    expect(markup).toContain('data-expired="true"')
    expect(markup).toContain(">Expired<")
    expect(markup.match(/data-slot="inline-confirm-trigger"/g)?.length).toBe(2)
  })

  test("a locked revoke says why in visible text", () => {
    const locked = [{ ...tokens[1]!, revokeDisabledReason: "Used by the running backup" }]
    const markup = html(<TokenList tokens={locked} capabilities={catalog} now={now} onRevoke={noop} />)
    expect(markup).toContain('data-slot="token-list-revoke-reason"')
    expect(markup).toContain("Used by the running backup")
    expect(markup).toMatch(
      /data-slot="inline-confirm-trigger"[^>]*disabled=""|disabled=""[^>]*data-slot="inline-confirm-trigger"/,
    )
  })

  test("MCP clients get the primary icon, plain tokens the agent icon, kind stays readable", () => {
    const markup = html(
      <TokenList
        tokens={[
          { id: "a", name: "Desktop client", kind: "MCP client", capabilities: [] },
          { id: "b", name: "script", hint: "pk_…7f3a", capabilities: [] },
        ]}
        capabilities={catalog}
        now={now}
      />,
    )
    expect(markup.indexOf('data-tone="primary"')).toBeLessThan(markup.indexOf('data-tone="agent"'))
    expect(markup).toContain('<span class="sr-only"> · MCP client</span>')
    expect(markup).toContain(">pk_…7f3a</code>")
  })

  test("caps pills per token", () => {
    const markup = html(<TokenList tokens={tokens.slice(0, 1)} capabilities={catalog} now={now} maxPills={1} />)
    expect(markup).toContain("+2 more")
  })

  test("pages through tokens", () => {
    const markup = html(
      <TokenList
        tokens={tokens}
        capabilities={catalog}
        now={now}
        paging={{ page: 1, pageSize: 2, total: 5, onPageChange: noop }}
      />,
    )
    expect(markup).toContain('data-slot="token-list-pager"')
    expect(markup).toContain("1–2 of 5")
    expect(markup).toContain('data-slot="token-list-pager" aria-label="Token pages"')
    expect(markup).toMatch(/aria-label="Previous page"[^>]*disabled=""|disabled=""[^>]*aria-label="Previous page"/)
  })

  test("never renders more rows than a page", () => {
    const many = Array.from({ length: 30 }, (_, index) => ({ id: `t${index}`, name: `t${index}`, capabilities: [] }))
    const markup = html(
      <TokenList
        tokens={many}
        capabilities={catalog}
        now={now}
        paging={{ page: 1, pageSize: 10, total: 30, onPageChange: noop }}
      />,
    )
    expect(markup.match(/data-slot="token-list-item"/g)?.length).toBe(10)
  })

  test("loading, error and empty branches", () => {
    expect(html(<TokenList tokens={[]} capabilities={catalog} now={now} loading />)).toContain(
      'data-slot="token-list-loading"',
    )
    expect(html(<TokenList tokens={[]} capabilities={catalog} now={now} error="Failed" />)).toContain('role="alert"')
    const empty = html(<TokenList tokens={[]} capabilities={catalog} now={now} />)
    expect(empty).toContain('data-slot="empty"')
    expect(empty).not.toContain("token-list-pager")
  })

  test("table layout shows client, can, devices, last used and revoke columns", () => {
    const markup = html(<TokenList tokens={tokens} capabilities={catalog} now={now} onRevoke={noop} layout="table" />)
    expect(markup).toContain('data-layout="table"')
    expect(markup.match(/<th scope="col"/g)?.length).toBe(5)
    for (const heading of [">Client<", ">Can<", ">Devices<", ">Last used<", ">Actions<"])
      expect(markup).toContain(heading)
    expect(markup.match(/<tr data-slot="token-list-item"/g)?.length).toBe(2)
    expect(markup).toContain(">See screens, Act, unknown.cap<")
    expect(markup.match(/data-risky="true"/g)?.length).toBe(1)
    expect(markup).toContain("· risky</span>")
    expect(markup).toContain(">All devices<")
    expect(markup).toContain(">5 min ago<")
    expect(markup).toContain(">Never used<")
    expect(markup).toContain(">Expired<")
    expect(markup.match(/data-slot="inline-confirm-trigger"/g)?.length).toBe(2)
  })

  test("table layout without revoke drops the action column and fills empty cells", () => {
    const markup = html(
      <TokenList
        tokens={[{ id: "x", name: "bare", capabilities: [] }]}
        capabilities={catalog}
        now={now}
        layout="table"
      />,
    )
    expect(markup.match(/<th scope="col"/g)?.length).toBe(4)
    expect(markup).toContain(">Nothing<")
    expect(markup).toContain(">All<")
    expect(markup).not.toContain("inline-confirm-trigger")
  })

  test("a header names the list and carries the action outside the card", () => {
    const markup = html(
      <TokenList
        tokens={tokens}
        capabilities={catalog}
        now={now}
        title="MCP clients"
        action={newTokenButton}
        layout="table"
      />,
    )
    const id = /aria-labelledby="([^"]+)"/.exec(markup)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`<h3 id="${id}"`)
    expect(markup).not.toMatch(/data-slot="token-list"[^>]*aria-label=/)
    expect(markup.indexOf("New token")).toBeLessThan(markup.indexOf('data-slot="token-list-card"'))
  })

  test("table cells escape hostile names and scopes", () => {
    const markup = html(
      <TokenList
        tokens={[{ id: "h", name: hostile, scope: hostile, capabilities: [hostile] }]}
        capabilities={[...catalog, { id: hostile, label: hostile, group: "x" }]}
        now={now}
        layout="table"
      />,
    )
    expectEscaped(markup)
  })
})

describe("NewToken", () => {
  test("renders the form with name, capabilities, scope and expiry", () => {
    const markup = html(
      <NewToken
        capabilities={catalog}
        devices={devices}
        expiryOptions={[
          { value: "30", label: "30 days" },
          { value: "never", label: "Never" },
        ]}
        onSubmit={noop}
      />,
    )
    expect(markup).toMatch(/^<form data-slot="new-token" data-state="form"/)
    expect(markup).toContain('data-slot="capability-picker"')
    expect(markup).toContain('data-slot="device-scope-picker"')
    expect(markup).toContain('data-slot="select-trigger"')
    expect(markup).not.toContain("new-token-warning")
  })

  test("shows the created secret once, with a warning, and no form", () => {
    const markup = html(
      <NewToken
        capabilities={catalog}
        devices={devices}
        expiryOptions={[]}
        onSubmit={noop}
        created={{ name: "home-automation", secret: "pk_example_secret_value" }}
        onCopySecret={noop}
        onDone={noop}
      />,
    )
    expect(markup).toContain('data-state="created"')
    expect(markup).toContain('data-slot="new-token-warning"')
    expect(markup).toContain("shown only once")
    expect(markup).toContain('value="pk_example_secret_value"')
    expect(markup).not.toContain("<form")
    const announced = markup.match(/<div data-slot="new-token-announce" role="status"[^]*?<\/div>/)?.[0] ?? ""
    expect(announced).toContain("shown only once")
    expect(announced).not.toContain("pk_example_secret_value")
    expect(markup).not.toMatch(/^<div[^>]*aria-live/)
  })

  test("app errors are shown", () => {
    const markup = html(
      <NewToken
        capabilities={catalog}
        devices={devices}
        expiryOptions={[]}
        onSubmit={noop}
        errors={{ name: "Taken", form: "Server said no" }}
      />,
    )
    expect(markup).toContain("Taken")
    expect(markup).toContain('data-slot="new-token-error"')
  })
})

describe("AiProviderForm", () => {
  const providers = [
    { value: "anthropic", label: "Anthropic" },
    { value: "local", label: "Local model" },
  ]
  const base = {
    provider: "anthropic",
    keyRef: "env:PROVIDER_KEY",
    model: "",
    isDefault: true,
    dailyBudget: "2",
    monthlyBudget: "25.00",
  }

  test("a valid reference shows no error and allows a test", () => {
    const markup = html(<AiProviderForm providers={providers} value={base} onSubmit={noop} onTest={noop} />)
    expect(markup).toMatch(/^<form data-slot="ai-provider-form"/)
    expect(markup).not.toContain('data-slot="field-error"')
    expect(markup).toContain('role="switch" aria-checked="true"')
    expect(markup).toMatch(
      /<button[^>]*data-slot="button"(?![^>]*disabled="")[^>]*>(?:(?!<\/button>).)*Test connection/,
    )
  })

  test("a pasted key is rejected with a hint and the test is disabled", () => {
    const markup = html(
      <AiProviderForm
        providers={providers}
        value={{ ...base, keyRef: "sk-example-123" }}
        onSubmit={noop}
        onTest={noop}
      />,
    )
    expect(markup).toContain("Never paste the key itself")
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>(?:(?!<\/button>).)*Test connection/)
  })

  test("bad budgets and test results", () => {
    const bad = html(<AiProviderForm providers={providers} value={{ ...base, dailyBudget: "1e9" }} onSubmit={noop} />)
    expect(bad).toContain("Enter an amount")
    const ok = html(
      <AiProviderForm providers={providers} value={base} onSubmit={noop} onTest={noop} test={{ status: "ok" }} />,
    )
    expect(ok).toContain('data-status="ok"')
    expect(ok).toContain("The provider answered.")
    const failed = html(
      <AiProviderForm
        providers={providers}
        value={base}
        onSubmit={noop}
        onTest={noop}
        test={{ status: "error", message: hostile }}
      />,
    )
    expect(failed).toContain('data-status="error"')
    expectEscaped(failed)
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

describe("PushSettings", () => {
  const groups = [
    {
      id: "deliver",
      title: "Deliver to",
      items: [
        { id: "browser", label: "Browser push", checked: true, needsPermission: true },
        { id: "email", label: "Email", checked: false },
      ],
    },
  ]

  test("switch rows reflect state", () => {
    const markup = html(<PushSettings groups={groups} onCheckedChange={noop} />)
    expect(markup.match(/role="switch"/g)?.length).toBe(2)
    expect(markup).toContain('aria-checked="true"')
    expect(markup).not.toContain("push-settings-blocked")
  })

  test("denied permission disables only browser push and explains why", () => {
    const markup = html(<PushSettings groups={groups} onCheckedChange={noop} permission="denied" />)
    expect(markup).toContain('data-slot="push-settings-blocked"')
    expect(markup.match(/role="switch"[^>]*disabled=""/g)?.length).toBe(1)
  })

  test("default permission asks", () => {
    const markup = html(
      <PushSettings groups={groups} onCheckedChange={noop} permission="default" onRequestPermission={noop} />,
    )
    expect(markup).toContain('data-slot="push-settings-ask"')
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
        <ServerFacts name={hostile} facts={[{ label: hostile, value: hostile }]} />
        <McpEndpoint url={hostile} snippets={[{ id: "a", label: hostile, code: hostile }]} />
        <CapabilityPicker label={hostile} capabilities={evil} value={[hostile]} />
        <DeviceScopePicker label={hostile} devices={[{ id: "x", name: hostile }]} value={{ mode: "some", ids: [] }} />
        <TokenList
          tokens={[{ id: "x", name: hostile, hint: hostile, kind: hostile, scope: hostile, capabilities: [hostile] }]}
          capabilities={evil}
          now={now}
          onRevoke={noop}
        />
        <PasskeyList passkeys={[{ id: "x", name: hostile, createdAt: now }]} now={now} />
        <SettingsRow icon={glyph} label={hostile} description={hostile} />
        <SettingsAction hint={hostile} />
        <SettingsNote>{hostile}</SettingsNote>
        <UsageMeter label={hostile} spent={1} budget={2} note={hostile} />
        <NewToken
          capabilities={evil}
          devices={[]}
          expiryOptions={[]}
          onSubmit={noop}
          created={{ name: hostile, secret: hostile }}
        />
      </>,
    )
    expectEscaped(markup)
  })
})
