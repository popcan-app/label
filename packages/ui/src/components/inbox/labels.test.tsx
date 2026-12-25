import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import { OptionPrompt, optionPromptLabels, ReplyComposer, replyComposerLabels } from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  optionPromptLabels,
  replyComposerLabels,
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

describe("inbox labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(
      html(<OptionPrompt label="Pick one" options={[{ value: "a", label: "First" }]} onSubmit={noop} />),
    ).toContain(optionPromptLabels.submitLabel)
    expect(html(<ReplyComposer label="Reply" onSend={noop} />)).toContain(replyComposerLabels.sendLabel)
  })
})
