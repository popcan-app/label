import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  BackupDeviceRow,
  backupDeviceRowLabels,
  BackupLegend,
  backupLegendLabels,
  BackupStrip,
  backupStripLabels,
  BackupTable,
  backupTableLabels,
  KpiTile,
  kpiTileLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const today = 20_000

const consts: Record<string, unknown> = {
  backupDeviceRowLabels,
  backupLegendLabels,
  backupStripLabels,
  backupTableLabels,
  kpiTileLabels,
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

describe("backups labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<BackupDeviceRow name="Phone" count="1" attempts={[]} today={today} days={7} />)).toContain(
      backupDeviceRowLabels.stripName("Phone", 7),
    )
    expect(html(<BackupLegend />)).toContain(backupLegendLabels.weekly)
    expect(
      html(<BackupStrip label="Phone" attempts={[{ day: today, status: "ok" }]} today={today} days={1} />),
    ).toContain(`${backupStripLabels.dayName(0)}: ${backupStripLabels.states.ok}`)
    expect(html(<BackupTable backups={[]} now={0} />)).toContain(backupTableLabels.emptyTitle)
    expect(html(<KpiTile label="Size" value="1 GB" delta={{ direction: "up", value: "+1" }} />)).toContain(
      kpiTileLabels.directionLabels.up,
    )
  })
})
