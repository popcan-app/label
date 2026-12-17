import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as apps from "./index"

const noop = () => {}

describe("apps labels", () => {
  test("every labels const holds strings, functions or nested labels", () => {
    expectLabelConsts(labelConsts(apps))
  })

  test("own labels replace the defaults one by one", () => {
    const markup = renderToStaticMarkup(
      <apps.ApkCompare
        app="Shiftly"
        fileName="a.apk"
        verdict="new"
        file={{ version: "2" }}
        onConfirm={noop}
        onCancel={noop}
        labels={{ install: (app) => `Put ${app} on` }}
      />,
    )
    expect(markup).toContain("Put Shiftly on")
    expect(markup).toContain(apps.apkCompareLabels.other)
  })

  test("nested labels of a row reach its choices", () => {
    const markup = renderToStaticMarkup(
      <apps.AgentAccessRow
        label="Pay"
        value="never"
        onValueChange={noop}
        labels={{ levels: { allow: "Yes", ask: "First ask", never: "No" } }}
      />,
    )
    for (const word of ["Yes", "First ask", "No"]) expect(markup).toContain(word)
  })
})
