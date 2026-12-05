import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AccountCard } from "./account-card"
import { LineCard } from "./line-card"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"

describe("LineCard", () => {
  test("renders number, capabilities, cost, details and actions", () => {
    const markup = html(
      <LineCard
        number="+1 555 0101"
        label="US number"
        provider="Twilio"
        capabilities={["SMS", "Voice"]}
        cost="$1.15 / mo"
        details={[{ label: "Calls", value: "Rings the phone" }]}
        enabled
        onEnabledChange={noop}
        onRouting={noop}
        onRelease={noop}
      />,
    )
    expect(markup).toContain('data-slot="line-card"')
    expect(markup).toContain('data-state="on"')
    expect(markup).toContain("+1 555 0101")
    expect(markup).toContain("US number · Twilio")
    expect(markup).toContain("$1.15 / mo")
    expect(markup).toContain("Rings the phone")
    expect(markup).toContain('aria-label="Line US number"')
    expect(markup).toContain("Routing")
    expect(markup).toContain('aria-label="US number menu"')
    expect(markup).not.toContain("Paused")
  })

  test("duplicate capabilities and detail labels render and long capabilities truncate", () => {
    const markup = html(
      <LineCard
        number="1"
        label="L"
        capabilities={["SMS", "SMS", "x".repeat(300)]}
        details={[
          { label: "Note", value: "a" },
          { label: "Note", value: "b" },
        ]}
        enabled
        onEnabledChange={noop}
      />,
    )
    expect(markup.match(/>SMS</g)?.length).toBe(2)
    expect(markup).toContain(`title="${"x".repeat(300)}"`)
    expect(markup).toMatch(/class="min-w-0 truncate" dir="auto" title="x{300}"/)
    expect(markup.match(/>Note</g)?.length).toBe(2)
  })

  test("a paused line says so in text", () => {
    const markup = html(<LineCard number="+1 555 0177" label="Sign-ups" enabled={false} onEnabledChange={noop} />)
    expect(markup).toContain('data-state="off"')
    expect(markup).toContain("Paused")
    expect(markup).not.toContain("Routing")
    expect(markup).not.toContain('data-slot="more-menu"')
  })

  test("disabled reaches the switch and the actions", () => {
    const markup = html(
      <LineCard number="1" label="L" enabled onEnabledChange={noop} onRouting={noop} onRelease={noop} disabled />,
    )
    expect(markup.match(/disabled=""/g)?.length).toBeGreaterThanOrEqual(3)
  })

  test("hostile text stays plain and bounded", () => {
    const markup = html(
      <LineCard number={`${hostile}‮${"9".repeat(500)}`} label={hostile} enabled onEnabledChange={noop} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("‮")
    expect(markup).not.toContain("9".repeat(200))
  })
})

describe("AccountCard", () => {
  test("renders a healthy mailbox with its status", () => {
    const markup = html(
      <AccountCard name="Personal" address="alex@example.com" kind="IMAP" status="Synced" onReconnect={noop} />,
    )
    expect(markup).toContain('data-slot="account-card"')
    expect(markup).toContain('data-state="ok"')
    expect(markup).toContain("alex@example.com")
    expect(markup).toContain("Synced")
    expect(markup).not.toContain("Sign in again")
  })

  test("an error replaces the status and offers reconnecting", () => {
    const markup = html(
      <AccountCard
        name="Old"
        address="old@example.net"
        status="Synced"
        error="Password rejected"
        onReconnect={noop}
        onRemove={noop}
      />,
    )
    expect(markup).toContain('data-state="error"')
    expect(markup).toMatch(/data-slot="account-card-error"[^>]*overflow-wrap:anywhere[^>]*>Password rejected</)
    expect(markup).not.toContain('title="Password rejected"')
    expect(markup).not.toContain("Synced")
    expect(markup).toContain("Sign in again")
    expect(markup).toContain('aria-label="Old menu"')
  })

  test("hostile text stays plain", () => {
    const markup = html(<AccountCard name={hostile} address={`${hostile}‮`} error={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("‮")
  })
})
