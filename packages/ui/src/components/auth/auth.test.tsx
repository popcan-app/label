import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AuthLayout } from "./auth-layout"
import { ConfirmItsYou } from "./confirm-its-you"
import { PublicId } from "./public-id"
import { RecoveryPhraseGrid } from "./recovery-phrase-grid"
import { SignInForm } from "./sign-in-form"
const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = '<img src=x onerror="alert(1)"><script>alert(2)</script>\u202Eevil'
const footer = <a href="#help">Help</a>
const words = [
  "ample",
  "birch",
  "cobalt",
  "dune",
  "ember",
  "fable",
  "gravel",
  "harbor",
  "inlet",
  "juniper",
  "kestrel",
  "lumen",
]

function expectSafe(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
}

describe("AuthLayout", () => {
  test("labels the card by its heading and the footer as navigation", () => {
    const markup = html(
      <AuthLayout brand="popcan" title="Sign in" footer={footer}>
        <p>body</p>
      </AuthLayout>,
    )
    expect(markup).toContain('data-slot="auth-layout"')
    expect(markup).toMatch(/<section[^>]*aria-labelledby="([^"]+)"[\s\S]*<h1 id="\1"/)
    expect(markup).toContain('<nav data-slot="auth-layout-footer" aria-label="More"')
  })
})

describe("SignInForm", () => {
  test("puts the passkey first and offers the password fallback", () => {
    const markup = html(<SignInForm onPasskey={noop} onPasswordSubmit={noop} />)
    expect(markup).toContain('data-method="passkey"')
    expect(markup).toContain("Sign in with a passkey")
    expect(markup).toContain("Use a password instead")
    expect(markup).not.toContain('type="password"')
    expect(markup.indexOf("sign-in-passkey")).toBeLessThan(markup.indexOf("sign-in-switch"))
  })

  test("shows the password form with an error in a live region", () => {
    const markup = html(
      <SignInForm defaultMethod="password" onPasskey={noop} onPasswordSubmit={noop} error={hostile} showUsername />,
    )
    expect(markup).toContain('type="password"')
    expect(markup).toContain('autoComplete="current-password"')
    expect(markup).toContain('autoComplete="username"')
    expect(markup).toContain('aria-live="assertive"')
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toMatch(/type="password"[^>]*aria-describedby="([^"]+)"[\s\S]*data-slot="sign-in-error" id="\1"/)
    expectSafe(markup)
  })

  test("marks pending and explains a missing passkey", () => {
    const pending = html(<SignInForm onPasskey={noop} pending="passkey" />)
    expect(pending).toContain('aria-busy="true"')
    expect(pending).not.toContain("Use a password instead")
    const unavailable = html(<SignInForm onPasskey={noop} passkeyUnavailable="This browser has no passkeys" />)
    expect(unavailable).toMatch(/aria-describedby="([^"]+)"[\s\S]*id="\1"[^>]*>This browser has no passkeys/)
    expect(unavailable).toMatch(
      /<button[^>]*disabled=""[^>]*data-slot="sign-in-passkey"|data-slot="sign-in-passkey"[^>]*disabled=""/,
    )
  })
})

describe("ConfirmItsYou", () => {
  test("defaults to the passkey and offers the password", () => {
    const markup = html(
      <ConfirmItsYou action="Reveal a password" onPasskey={noop} onPasswordSubmit={noop} onCancel={noop} />,
    )
    expect(markup).toContain('data-method="passkey"')
    expect(markup).toContain("Use a password instead")
    expect(markup).toContain(">Cancel<")
  })
  test("password only shows the form", () => {
    const markup = html(<ConfirmItsYou onPasswordSubmit={noop} error="Wrong password" pending />)
    expect(markup).toContain('data-method="password"')
    expect(markup).toContain('type="password"')
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain("Wrong password")
    expect(markup).toMatch(/aria-describedby="([^"]+)"[\s\S]*data-slot="confirm-its-you-error" id="\1"/)
    expect(markup).not.toContain("Use a passkey instead")
  })
})

describe("RecoveryPhraseGrid", () => {
  test("numbers every word and keeps words out of labels and titles", () => {
    const markup = html(
      <RecoveryPhraseGrid words={words} onCopy={noop} onPrint={noop} saved={false} onSavedChange={noop} />,
    )
    expect(markup.match(/data-slot="recovery-phrase-word"/g)?.length).toBe(12)
    for (const [index, word] of words.entries()) {
      expect(markup).toContain(`>${index + 1}.</span>`)
      expect(markup).toContain(`>${word}</span>`)
    }
    for (const attr of markup.match(/(?:title|aria-label)="[^"]*"/g) ?? []) {
      for (const word of words) expect(attr).not.toContain(word)
    }
    expect(markup).toContain('translate="no"')
    expect(markup).toContain('data-slot="checkbox"')
    expect(markup).not.toContain("recovery-phrase-invalid")
  })
  test("checks the length against wordCount", () => {
    const twentyFour = [...words, ...words]
    expect(html(<RecoveryPhraseGrid words={twentyFour} />)).toContain('data-valid="false"')
    const markup = html(<RecoveryPhraseGrid words={twentyFour} wordCount={24} />)
    expect(markup).toContain('data-valid="true"')
    expect(markup.match(/data-slot="recovery-phrase-word"/g)?.length).toBe(24)
  })
  test("warns about a wrong length and escapes words", () => {
    const markup = html(<RecoveryPhraseGrid words={[hostile]} />)
    expect(markup).toContain('data-valid="false"')
    expect(markup).toContain("recovery-phrase-invalid")
    expectSafe(markup)
  })
})

describe("PublicId", () => {
  test("groups the id and copies the clean value", () => {
    const markup = html(<PublicId id="ab12-cd34-ef56" onCopy={noop} />)
    expect(markup).toContain("<span>ab12</span><span>cd34</span><span>ef56</span>")
    expect(markup).toContain('aria-label="Copy ID"')
    expect(html(<PublicId id="" onCopy={noop} />)).not.toContain("copy-button")
  })
  test("strips hostile characters and falls back on a bad group size", () => {
    const markup = html(<PublicId id={hostile} groupSize={0} />)
    expect(markup).toContain('dir="ltr"')
    expect(markup).not.toContain("\u202E")
    expect(markup).toContain("<span>imgs</span><span>rcxo</span>")
    expectSafe(markup)
  })
})
