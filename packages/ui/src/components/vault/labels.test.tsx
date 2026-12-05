import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  actorLabels,
  BindingChips,
  bindingChipsLabels,
  CardView,
  cardViewLabels,
  ChangeHistory,
  changeHistoryLabels,
  OtpCode,
  otpCodeLabels,
  PersonaView,
  personaViewLabels,
  riskAcceptDialogLabels,
  SecretValue,
  secretValueLabels,
  vaultKindLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)

const consts: Record<string, unknown> = {
  actorLabels,
  bindingChipsLabels,
  cardViewLabels,
  changeHistoryLabels,
  otpCodeLabels,
  personaViewLabels,
  riskAcceptDialogLabels,
  secretValueLabels,
  vaultKindLabels,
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

describe("vault labels", () => {
  test("every component labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<BindingChips items={[]} label="Bound to" />)).toContain(bindingChipsLabels.empty)
    expect(html(<ChangeHistory items={[]} />)).toContain(changeHistoryLabels.emptyLabel)
    expect(html(<OtpCode code="123456" now={0} issuedAt={0} />)).toContain(`aria-label="${otpCodeLabels.label}"`)
    expect(html(<SecretValue value="example-value" label="Password" />)).toContain(
      `aria-label="${secretValueLabels.revealLabel}"`,
    )
    expect(html(<CardView name="Card" brand="Debit" number="4242424242424242" />)).toContain(cardViewLabels.number)
    expect(html(<PersonaView persona={{ name: "", emails: [], phones: [], addresses: [] }} />)).toContain(
      personaViewLabels.empty,
    )
  })
})
