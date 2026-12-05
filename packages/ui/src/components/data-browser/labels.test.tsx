import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const noop = () => {}
const consts = labelConsts(area)
const column = { name: "id", type: "integer" } as const

describe("data-browser label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual([
      "dataDropTargetLabels",
      "dataGridLabels",
      "databaseStackLabels",
      "schemaCardsLabels",
      "sqlConsoleLabels",
      "tableChipsLabels",
      "valueViewerLabels",
    ])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test.each([
    [
      "DataDropTarget",
      <area.DataDropTarget key="d" onFiles={noop} over error="Too big" onDismissError={noop}>
        <p />
      </area.DataDropTarget>,
      [area.dataDropTargetLabels.title, area.dataDropTargetLabels.dismissLabel],
    ],
    ["DataGrid", <area.DataGrid key="g" label="Rows" columns={[column]} rows={[]} />, [area.dataGridLabels.empty]],
    [
      "DatabaseStack",
      <area.DatabaseStack key="s" name="Notes" files={[{ name: "notes.db" }, { name: "cache.db" }]} />,
      [area.databaseStackLabels.countLabel(2)],
    ],
    ["SchemaCards", <area.SchemaCards key="c" tables={[]} />, [area.schemaCardsLabels.empty]],
    [
      "SqlConsole",
      <area.SqlConsole key="q" onRun={noop} />,
      [area.sqlConsoleLabels.label, area.sqlConsoleLabels.runLabel, area.sqlConsoleLabels.shortcutHint],
    ],
    [
      "TableChips",
      <area.TableChips key="t" label="Tables" tables={[{ name: "a" }, { name: "b" }, { name: "c" }]} limit={1} />,
      [area.tableChipsLabels.moreText(2)],
    ],
    ["ValueViewer", <area.ValueViewer key="v" />, [area.valueViewerLabels.empty]],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
