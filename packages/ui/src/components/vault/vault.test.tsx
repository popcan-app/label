import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ActorTag } from "./actor-tag"
import { BindingChips, type BindingItem } from "./binding-chips"
import { ChangeHistory, type ChangeHistoryItem } from "./change-history"
import { OtpCode } from "./otp-code"
import { SecretValue } from "./secret-value"
import { VaultRow } from "./vault-row"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>"
const secret = "correct-horse-example-9f3a"

function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).toContain("&lt;img")
}

describe("SecretValue", () => {
  test("never puts the value into markup while masked", () => {
    const markup = html(<SecretValue label="Password" value={secret} onCopy={noop} />)
    expect(markup).not.toContain(secret)
    expect(markup).not.toContain("correct")
    expect(markup).toContain('data-slot="secret-value"')
    expect(markup).toContain('data-state="masked"')
    expect(markup).toContain('role="group"')
    expect(markup).toContain('aria-label="Password"')
    expect(markup).toContain('aria-label="Reveal"')
    expect(markup).toContain('aria-label="Copy"')
    expect(markup).toContain("Hidden")
    expect(markup).toContain("•".repeat(12))
  })

  test("the mask length does not follow the secret length", () => {
    const short = html(<SecretValue label="Password" value="ab" />)
    const long = html(<SecretValue label="Password" value={"x".repeat(80)} />)
    expect(short).toBe(long)
  })

  test("a controlled revealed value overrides the default and a non-revealable secret never shows", () => {
    expect(html(<SecretValue label="Password" value={secret} revealed={false} defaultRevealed />)).not.toContain(secret)
    const locked = html(<SecretValue label="Password" value={secret} defaultRevealed revealable={false} />)
    expect(locked).not.toContain(secret)
    expect(locked).not.toContain('aria-label="Reveal"')
  })

  test("shows the value as text when revealed, never in a title or label", () => {
    const markup = html(<SecretValue label="Password" value={secret} defaultRevealed />)
    expect(markup).toContain('data-state="revealed"')
    expect(markup).toContain(`>${secret}<`)
    expect(markup).not.toContain(`title="${secret}"`)
    expect(markup).not.toContain(`aria-label="${secret}"`)
    expect(markup).toContain('aria-label="Hide"')
  })

  test("escapes hostile values and clips huge ones", () => {
    expectEscaped(html(<SecretValue label="Password" value={hostile} defaultRevealed />))
    const huge = html(<SecretValue label="Password" value={"a".repeat(10_000)} defaultRevealed />)
    expect(huge).not.toContain("a".repeat(4097))
    expect(huge).toContain("…")
  })

  test("disabled dims the text once and disables both controls", () => {
    const markup = html(<SecretValue label="Password" value={secret} onCopy={noop} disabled />)
    expect(markup.match(/<button[^>]*disabled=""/g)?.length).toBe(2)
    expect(markup).not.toMatch(/data-slot="secret-value"[^>]*opacity-45/)
  })

  test("copied state is announced", () => {
    const markup = html(<SecretValue label="Password" value={secret} onCopy={noop} copied />)
    expect(markup).toContain('aria-label="Copied"')
    expect(markup).toContain('role="status"')
  })
})

describe("OtpCode", () => {
  const issuedAt = 1_764_000_000_000

  test("splits the code and shows the countdown", () => {
    const markup = html(<OtpCode code="482113" issuedAt={issuedAt} now={issuedAt + 12_000} onCopy={noop} />)
    expect(markup).toContain('data-slot="otp-code"')
    expect(markup).toContain('data-state="active"')
    expect(markup).toContain('aria-label="One-time code"')
    expect(markup).toContain("<span>482</span><span>113</span>")
    expect(markup).toContain("tabular-nums")
    expect(markup).toContain("18 seconds left")
    expect(markup).toContain("stroke-ok")
    expect(markup).toContain('aria-label="Copy code"')
  })

  test("warns near the end and marks an expired code", () => {
    expect(html(<OtpCode code="482113" issuedAt={issuedAt} now={issuedAt + 27_000} />)).toContain("stroke-warn")
    const expired = html(<OtpCode code="482113" issuedAt={issuedAt} now={issuedAt + 31_000} onCopy={noop} />)
    expect(expired).toContain('data-state="expired"')
    expect(expired).toContain("Expired")
    expect(expired).toMatch(/<button[^>]*disabled=""/)
    expect(html(<OtpCode code="482113" issuedAt={issuedAt} now={issuedAt} onCopy={noop} />)).not.toMatch(
      /<button[^>]*disabled=""/,
    )
  })

  test("eight digits group in fours; hostile codes render nothing executable", () => {
    expect(html(<OtpCode code="48211390" issuedAt={issuedAt} now={issuedAt} />)).toContain(
      "<span>4821</span><span>1390</span>",
    )
    const markup = html(<OtpCode code={hostile} issuedAt={issuedAt} now={issuedAt} onCopy={noop} />)
    expect(markup).toContain('data-state="invalid"')
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).not.toContain('aria-label="Copy code"')
  })
})

describe("ActorTag", () => {
  test("renders icon and text for every actor", () => {
    for (const [actor, text] of [
      ["you", "You"],
      ["agent", "Agent"],
      ["mcp", "MCP"],
      ["skill", "Skill"],
      ["task", "Task"],
    ] as const) {
      const markup = html(<ActorTag actor={actor} />)
      expect(markup).toContain(`data-actor="${actor}"`)
      expect(markup).toContain(`>${text}<`)
      expect(markup).toContain("<svg")
    }
  })

  test("escapes hostile details", () => {
    const markup = html(<ActorTag actor="mcp" detail={hostile} />)
    expectEscaped(markup)
    expect(markup).toContain("<bdi>")
  })
})

describe("VaultRow", () => {
  test("is a button with the kind, name, detail and risk", () => {
    const markup = html(
      <VaultRow
        kind="otp"
        name="Parcelo 2FA"
        detail="track.example.net"
        selected
        risk={{ label: "Reused", tone: "danger" }}
      />,
    )
    expect(markup).toMatch(/^<button data-slot="vault-row" data-kind="otp" type="button" aria-current="true"/)
    expect(markup).toContain('data-slot="vault-kind-icon"')
    expect(markup).toContain('title="Parcelo 2FA"')
    expect(markup).toContain("One-time code")
    expect(markup).toContain('data-slot="vault-row-risk"')
    expect(markup).toContain('data-tone="danger"')
  })

  test("names the last editor with an icon and text", () => {
    const markup = html(<VaultRow kind="password" name="Greenleaf login" by="agent" byLabel="Built-in agent" />)
    expect(markup).toContain('data-slot="vault-row-by"')
    expect(markup).toContain('title="Built-in agent"')
    expect(markup).toContain('<span class="sr-only">Built-in agent</span>')
  })

  test("escapes hostile names", () => {
    expectEscaped(html(<VaultRow kind="password" name={hostile} detail={hostile} />))
  })
})

const changes: ChangeHistoryItem[] = Array.from({ length: 8 }, (_, index) => ({
  id: `c${index}`,
  actor: "agent",
  time: `Dec ${index + 1}`,
  summary: `Change ${index + 1}`,
  kind: index === 0 ? "value" : "read",
}))

describe("ChangeHistory", () => {
  test("caps the list and offers show more", () => {
    const markup = html(<ChangeHistory items={changes} maxItems={3} />)
    expect(markup.match(/data-slot="change-history-item"/g)?.length).toBe(3)
    expect(markup).toContain("Show 5 more")
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).toContain("<ol")
    expect(markup).toContain("<time")
  })

  test("shows every item when expanded and loads older pages", () => {
    const markup = html(<ChangeHistory items={changes} maxItems={3} defaultExpanded hasMore onLoadMore={noop} />)
    expect(markup.match(/data-slot="change-history-item"/g)?.length).toBe(8)
    expect(markup).toContain("Show less")
    expect(markup).toContain('data-slot="change-history-load-more"')
  })

  test("never renders more than its hard cap", () => {
    const many = Array.from({ length: 500 }, (_, index): ChangeHistoryItem => ({
      id: `m${index}`,
      actor: "you",
      time: "t",
      summary: "s",
    }))
    const markup = html(<ChangeHistory items={many} defaultExpanded />)
    expect(markup.match(/data-slot="change-history-item"/g)?.length).toBe(200)
  })

  test("empty state and masked value diffs", () => {
    expect(html(<ChangeHistory items={[]} />)).toContain("No changes yet")
    const markup = html(<ChangeHistory items={changes.slice(0, 1)} />)
    expect(markup).toContain('<del class="text-danger">')
    expect(markup).not.toContain("Show")
  })

  test("escapes hostile summaries", () => {
    expectEscaped(
      html(
        <ChangeHistory items={[{ id: "x", actor: "skill", actorDetail: hostile, time: hostile, summary: hostile }]} />,
      ),
    )
  })
})

const bindings: BindingItem[] = [
  { id: "s1", kind: "site", label: "shop.example.com" },
  { id: "k1", kind: "skill", label: "greenleaf/login.ts" },
  { id: "p1", kind: "app", label: "Greenleaf", removable: false },
]

describe("BindingChips", () => {
  test("renders labelled removable chips", () => {
    const markup = html(<BindingChips label="Bound to" items={bindings} onRemove={noop} />)
    expect(markup).toContain('aria-label="Bound to"')
    expect(markup.match(/data-slot="binding-chip"/g)?.length).toBe(3)
    expect(markup).toContain('aria-label="Remove shop.example.com"')
    expect(markup).toContain('aria-label="Remove greenleaf/login.ts"')
    expect(markup).not.toContain('aria-label="Remove Greenleaf"')
  })

  test("read-only without onRemove, empty state, cap", () => {
    expect(html(<BindingChips label="Bound to" items={bindings} />)).not.toContain("binding-chip-remove")
    const disabled = html(<BindingChips label="Bound to" items={bindings} onRemove={noop} disabled />)
    expect(disabled.match(/<button[^>]*disabled=""/g)?.length).toBe(2)
    expect(disabled).not.toMatch(/data-slot="binding-chip"[^>]*opacity-45/)
    expect(html(<BindingChips label="Bound to" items={[]} />)).toContain("No bindings")
    const many = Array.from({ length: 30 }, (_, index): BindingItem => ({
      id: `b${index}`,
      kind: "device",
      label: `D${index}`,
    }))
    const markup = html(<BindingChips label="Bound to" items={many} maxItems={5} />)
    expect(markup.match(/data-slot="binding-chip"/g)?.length).toBe(5)
    expect(markup).toContain("25 more")
  })

  test("escapes hostile labels", () => {
    expectEscaped(
      html(<BindingChips label="Bound to" items={[{ id: "h", kind: "site", label: hostile }]} onRemove={noop} />),
    )
  })
})
