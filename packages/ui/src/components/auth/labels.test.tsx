import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AuthLayout,
  authLayoutLabels,
  AuthSteps,
  authStepsLabels,
  ConfirmItsYou,
  confirmItsYouLabels,
  CsvImport,
  csvImportLabels,
  IntegrationSwitches,
  integrationSwitchesLabels,
  LoginForm,
  loginFormLabels,
  OAuthConsent,
  oauthConsentLabels,
  PublicId,
  publicIdLabels,
  RecoverSteps,
  recoverStepsLabels,
  RecoveryPhraseGrid,
  recoveryPhraseGridLabels,
  SetupSteps,
  setupStepsLabels,
  SignInForm,
  signInFormLabels,
  VariablesForm,
  variablesFormLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  authLayoutLabels,
  authStepsLabels,
  confirmItsYouLabels,
  csvImportLabels,
  integrationSwitchesLabels,
  loginFormLabels,
  oauthConsentLabels,
  publicIdLabels,
  recoverStepsLabels,
  recoveryPhraseGridLabels,
  setupStepsLabels,
  signInFormLabels,
  variablesFormLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

const footer = <a href="/help">Help</a>

const steps = [
  { id: "a", label: "Name the server" },
  { id: "b", label: "Add a passkey" },
]

describe("auth labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<AuthLayout title="Sign in" footer={footer} />)).toContain(authLayoutLabels.footerLabel)
    expect(html(<AuthSteps steps={steps} current={0} />)).toContain(authStepsLabels.label)
    expect(html(<SetupSteps steps={steps} current={0} />)).toContain(setupStepsLabels.label)
    expect(html(<RecoverSteps steps={steps} current={0} />)).toContain(recoverStepsLabels.label)
    expect(html(<ConfirmItsYou onPasskey={noop} />)).toContain(confirmItsYouLabels.passkeyLabel)
    expect(
      html(<CsvImport status="empty" onFiles={noop} fields={[{ id: "name", label: "Name", required: true }]} />),
    ).toContain(csvImportLabels.dropTitle)
    expect(
      html(
        <IntegrationSwitches
          items={[
            { id: "a", label: "A", checked: true },
            { id: "b", label: "B", checked: false },
          ]}
          maxItems={1}
          onCheckedChange={noop}
        />,
      ),
    ).toContain(integrationSwitchesLabels.moreLabel(1))
    expect(html(<LoginForm />)).toContain(loginFormLabels.previewHint)
    expect(html(<OAuthConsent clientName="Client" capabilities={[]} onAllow={noop} onDeny={noop} />)).toContain(
      oauthConsentLabels.allowLabel,
    )
    expect(html(<PublicId id="ABCD-EFGH" onCopy={noop} />)).toContain(publicIdLabels.copyLabel)
    expect(html(<RecoveryPhraseGrid words={["one", "two"]} />)).toContain(recoveryPhraseGridLabels.invalidLabel)
    expect(html(<SignInForm onPasskey={noop} />)).toContain(signInFormLabels.passkeyLabel)
    expect(
      html(
        <VariablesForm
          variables={[{ id: "a", name: "", value: "x" }]}
          onVariablesChange={noop}
          onAdd={noop}
          onSubmit={noop}
        />,
      ),
    ).toContain(variablesFormLabels.removeLabel("", 1))
  })
})
