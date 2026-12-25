import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ActorTag } from "./actor-tag"
import { OtpCode } from "./otp-code"
import { SecretValue } from "./secret-value"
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
