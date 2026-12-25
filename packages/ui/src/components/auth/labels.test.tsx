import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AuthLayout,
  authLayoutLabels,
  ConfirmItsYou,
  confirmItsYouLabels,
  PublicId,
  publicIdLabels,
  RecoveryPhraseGrid,
  recoveryPhraseGridLabels,
  SignInForm,
  signInFormLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  authLayoutLabels,
  confirmItsYouLabels,
  publicIdLabels,
  recoveryPhraseGridLabels,
  signInFormLabels,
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
    expect(html(<ConfirmItsYou onPasskey={noop} />)).toContain(confirmItsYouLabels.passkeyLabel)
    expect(html(<PublicId id="ABCD-EFGH" onCopy={noop} />)).toContain(publicIdLabels.copyLabel)
    expect(html(<RecoveryPhraseGrid words={["one", "two"]} />)).toContain(recoveryPhraseGridLabels.invalidLabel)
    expect(html(<SignInForm onPasskey={noop} />)).toContain(signInFormLabels.passkeyLabel)
  })
})
