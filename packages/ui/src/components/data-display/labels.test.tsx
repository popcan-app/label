import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  CodeBlock,
  codeBlockLabels,
  CopyButton,
  copyButtonLabels,
  CopyField,
  copyFieldLabels,
  DataTable,
  dataTableLabels,
  DiffView,
  diffViewLabels,
  DropZone,
  dropZoneLabels,
  HeadersViewer,
  headersViewerLabels,
  JsonViewer,
  jsonViewerLabels,
  textDiffLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  codeBlockLabels,
  copyButtonLabels,
  copyFieldLabels,
  dataTableLabels,
  diffViewLabels,
  dropZoneLabels,
  headersViewerLabels,
  jsonViewerLabels,
  textDiffLabels,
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

interface Row {
  id: string
  name: string
}

const rows: Row[] = [{ id: "r1", name: "First" }]

describe("data-display labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<CodeBlock code="echo hello" />)).toContain(`aria-label="${codeBlockLabels.label}"`)
    expect(html(<CopyButton />)).toContain(copyButtonLabels.copyLabel)
    expect(html(<CopyField value="example-token" label="Token" masked onCopy={noop} />)).toContain(
      copyFieldLabels.showLabel,
    )
    expect(
      html(
        <DataTable
          label="Rows"
          columns={[{ id: "name", header: "Name", cell: (row: Row) => row.name }]}
          rows={rows}
          getRowId={(row) => row.id}
          selectedIds={[]}
          onSelectedIdsChange={noop}
        />,
      ),
    ).toContain(dataTableLabels.selectRowLabel(1))
    expect(html(<DiffView lines={[]} label="Changes" />)).toContain(diffViewLabels.empty)
    expect(html(<DropZone onFiles={noop} />)).toContain(dropZoneLabels.title)
    expect(html(<HeadersViewer headers={[]} />)).toContain(headersViewerLabels.empty)
    expect(html(<JsonViewer value={[1, 2, 3, 4, 5]} label="Body" maxChildren={2} />)).toContain(
      jsonViewerLabels.omittedLabel(3),
    )
  })
})
