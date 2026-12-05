import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const noop = () => {}
const consts = labelConsts(area)

describe("widgets label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual([
      "actionFormLabels",
      "devicePickerLabels",
      "walletFaceLabels",
      "widgetCardLabels",
      "widgetChartLabels",
      "widgetGalleryLabels",
      "widgetListLabels",
      "widgetUpdatedLabels",
    ])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test.each([
    [
      "ActionForm",
      <area.ActionForm key="f" fields={[]} onSubmit={noop} onCancel={noop} />,
      [area.actionFormLabels.submitLabel, area.actionFormLabels.cancelLabel],
    ],
    ["DevicePicker", <area.DevicePicker key="d" devices={[]} label="Device" />, [area.devicePickerLabels.empty]],
    [
      "WalletFace",
      <area.WalletFace key="w" name="Card" number="GL 4400 1234 5678" />,
      [area.walletFaceLabels.numberLabel("5678")],
    ],
    [
      "WidgetCard",
      <area.WidgetCard key="c" title="Stats" maker="Agent">
        body
      </area.WidgetCard>,
      [area.widgetCardLabels.makerLabel("Agent")],
    ],
    ["WidgetList", <area.WidgetList key="l" items={[]} />, [area.widgetListLabels.empty]],
    ["WidgetChart", <area.WidgetChart key="h" values={[]} label="Visits" />, [area.widgetChartLabels.empty]],
    [
      "WidgetGallery",
      <area.WidgetGallery key="g" items={[{ id: "a", label: "Shot", failed: true }]} />,
      [area.widgetGalleryLabels.failedLabel],
    ],
    ["WidgetUpdated", <area.WidgetUpdated key="u" at={0} now={1000} />, [area.widgetUpdatedLabels.justNow]],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
