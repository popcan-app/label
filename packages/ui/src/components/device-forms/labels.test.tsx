import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import { DeviceInspector, deviceInspectorLabels, NewDeviceForm, newDeviceFormLabels } from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  deviceInspectorLabels,
  newDeviceFormLabels,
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

describe("device-forms labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    const inspector = html(
      <DeviceInspector
        mode="eco"
        onModeChange={noop}
        control="you"
        onControlChange={noop}
        retry={{ attempts: 2, reason: "", nextAttemptAt: 0 }}
      />,
    )
    expect(inspector).toContain(deviceInspectorLabels.controlGroup)
    expect(inspector).toContain(deviceInspectorLabels.retryWithoutReason(2, "00:00").replace("'", "&#x27;"))
    expect(html(<NewDeviceForm versions={[{ value: "16", label: "Android 16" }]} onSubmit={noop} />)).toContain(
      newDeviceFormLabels.submit,
    )
  })
})
