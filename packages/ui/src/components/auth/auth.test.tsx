import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AuthLayout } from "./auth-layout"
import { RecoverSteps, SetupSteps } from "./auth-steps"
import { ConfirmItsYou } from "./confirm-its-you"
import { CsvImport } from "./csv-import"
import { IntegrationSwitches } from "./integration-switches"
import { LoginForm } from "./login-form"
import { OAuthConsent } from "./oauth-consent"
import { PublicId } from "./public-id"
import { RecoveryPhraseGrid } from "./recovery-phrase-grid"
import { SignInForm } from "./sign-in-form"
import { VariablesForm } from "./variables-form"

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

describe("steps", () => {
  const steps = [
    { id: "a", label: "Name the server" },
    { id: "b", label: "Add a passkey" },
    { id: "c", label: "Save the recovery phrase" },
  ]
  test("marks completed steps with text and the current step", () => {
    const markup = html(<SetupSteps steps={steps} current={1} />)
    expect(markup).toContain('aria-label="Setup progress"')
    expect(markup.match(/data-state="complete"/g)?.length).toBe(1)
    expect(markup.match(/aria-current="step"/g)?.length).toBe(1)
    expect(markup).toContain(">Done</span>")
    expect(markup).toContain("Current step")
  })
  test("recovery flow has its own label", () => {
    expect(html(<RecoverSteps steps={steps} current={0} />)).toContain('aria-label="Recovery progress"')
  })
})

describe("OAuthConsent", () => {
  const capabilities = [
    { id: "read", label: "See your devices" },
    { id: "pay", label: "Make payments", risky: true },
  ]
  test("isolates the client name and marks risky capabilities with text", () => {
    const markup = html(<OAuthConsent clientName={hostile} capabilities={capabilities} onAllow={noop} onDeny={noop} />)
    expect(markup).toContain('<bdi data-slot="oauth-consent-client"')
    expect(markup.match(/data-risky="true"/g)?.length).toBe(1)
    expect(markup).toContain("Risky")
    expect(markup).toContain(">Allow<")
    expect(markup).toContain(">Deny<")
    expectSafe(markup)
  })
  test("caps the list", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ id: `c${i}`, label: `Capability ${i}` }))
    const markup = html(<OAuthConsent clientName="CLI" capabilities={many} onAllow={noop} onDeny={noop} maxItems={5} />)
    expect(markup.match(/data-slot="oauth-capability"/g)?.length).toBe(5)
    expect(markup).toContain("35 more capabilities")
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

describe("IntegrationSwitches", () => {
  test("renders a labelled switch per item and the disabled reason", () => {
    const markup = html(
      <IntegrationSwitches
        title="Integrations"
        onCheckedChange={noop}
        items={[
          { id: "git", label: "Push skills", checked: true },
          { id: "hook", label: "Webhooks", checked: false, disabled: true, disabledReason: "Add a webhook first" },
        ]}
      />,
    )
    expect(markup.match(/role="switch"/g)?.length).toBe(2)
    expect(markup).toContain('aria-checked="true"')
    expect(markup).toContain("Add a webhook first")
  })
})

describe("VariablesForm", () => {
  test("shows problems linked to the name input and blocks saving", () => {
    const markup = html(
      <VariablesForm
        onVariablesChange={noop}
        onAdd={noop}
        onSubmit={noop}
        variables={[
          { id: "1", name: "HOST", value: "a" },
          { id: "2", name: "HOST", value: "b" },
          { id: "3", name: "", value: "" },
        ]}
      />,
    )
    expect(markup.match(/Another variable has this name/g)?.length).toBe(2)
    expect(markup).not.toContain("Give it a name")
    expect(markup).toMatch(/aria-describedby="([^"]+-error)"[\s\S]*id="\1"/)
    expect(markup).toMatch(/type="submit" disabled=""/)
  })
  test("disables adding at the cap and says why", () => {
    const markup = html(
      <VariablesForm
        onVariablesChange={noop}
        onAdd={noop}
        maxVariables={1}
        variables={[{ id: "1", name: "A", value: "" }]}
      />,
    )
    expect(markup).toContain("Up to 1 variables")
  })
})

describe("LoginForm", () => {
  test("shows the hint without a code and the code when given", () => {
    expect(html(<LoginForm />)).toContain("Paste the secret")
    const markup = html(<LoginForm code="482113" now={10_000} issuedAt={0} />)
    expect(markup).toContain('data-slot="otp-code"')
    expect(markup).toContain("482")
  })
})

describe("CsvImport", () => {
  const fields = [
    { id: "name", label: "Name", required: true },
    { id: "email", label: "Email", required: true },
  ]
  test("shows the drop zone when empty", () => {
    expect(html(<CsvImport status="empty" onFiles={noop} fields={fields} />)).toContain('data-slot="drop-zone"')
  })
  test("previews capped rows with a mapping per column and escapes cells", () => {
    const rows = [
      ["Name", "Email"],
      ...Array.from({ length: 20 }, (_, i) => [`Person ${i}`, `p${i}@example.com`]),
      [hostile, "x"],
    ]
    const markup = html(
      <CsvImport
        status="ready"
        onFiles={noop}
        fields={fields}
        rows={rows}
        mapping={["name", null]}
        onMappingChange={noop}
        onImport={noop}
        fileName="people.csv"
      />,
    )
    expect(markup.match(/<tr class="border-t/g)?.length).toBe(5)
    expect(markup).toContain('aria-label="Import Name as"')
    expect(markup).toContain("Choose a column for Email")
    expect(markup).toContain("First 5 of 21 rows")
    expectSafe(markup)
  })
  test("shows skeletons while parsing", () => {
    expect(html(<CsvImport status="parsing" onFiles={noop} fields={fields} />)).toContain("csv-import-loading")
  })
})
