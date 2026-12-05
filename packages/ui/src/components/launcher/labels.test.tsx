import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AppListItem,
  appListItemLabels,
  LauncherEditor,
  launcherEditorLabels,
  LauncherGrid,
  launcherGridLabels,
  type LauncherSection,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  appListItemLabels,
  launcherEditorLabels,
  launcherGridLabels,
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

const sections: LauncherSection[] = [{ id: "main", apps: [{ id: "a", name: "Parcelo" }] }]

describe("launcher labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<AppListItem name="Parcelo" running />)).toContain(appListItemLabels.runningLabel)
    expect(html(<LauncherEditor label="Edit" value={sections} onChange={noop} />)).toContain(
      launcherEditorLabels.instructions,
    )
    expect(html(<LauncherGrid label="Apps" sections={[]} />)).toContain(launcherGridLabels.empty)
  })
})
