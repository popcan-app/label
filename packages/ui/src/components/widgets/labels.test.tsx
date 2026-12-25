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
      "addWidgetTileLabels",
      "devicePickerLabels",
      "walletFaceLabels",
      "widgetCardLabels",
      "widgetChartLabels",
      "widgetFaceLabels",
      "widgetGalleryLabels",
      "widgetListLabels",
      "widgetLookMenuLabels",
      "widgetMosaicLabels",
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
      "WidgetChart stacked",
      <area.WidgetChart key="k" kind="stacked-bar" series={[{ id: "a", label: "A", values: [1] }]} label="Spend" />,
      [area.widgetChartLabels.categoryHeader, area.widgetChartLabels.totalHeader],
    ],
    ["AddWidgetTile", <area.AddWidgetTile key="t" />, [area.addWidgetTileLabels.label]],
    [
      "WidgetLookMenu",
      <area.WidgetLookMenu key="m" title="Points" size="s" tone="plain" onSizeChange={noop} onToneChange={noop} />,
      [area.widgetLookMenuLabels.menuLabel("Points")],
    ],
    [
      "WidgetMosaic",
      <area.WidgetMosaic key="o" arranging>
        <area.WidgetMosaicItem title="Points" onLater={noop} onRemove={noop}>
          card
        </area.WidgetMosaicItem>
      </area.WidgetMosaic>,
      [
        area.widgetMosaicLabels.earlierLabel("Points"),
        area.widgetMosaicLabels.laterLabel("Points"),
        area.widgetMosaicLabels.removeLabel("Points"),
      ],
    ],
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
