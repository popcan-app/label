import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { cleanupTotal, CleanupNotice, safeBytes, StorageCleanup, type CleanupItem } from "./storage-cleanup"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const GB = 1024 ** 3
const hostile = "<img src=x onerror=alert(1)>‮evil<script>alert(1)</script>"

const items: CleanupItem[] = [
  {
    id: "snap",
    label: "Old snapshots",
    description: "12 snapshots older than 30 days",
    bytes: 22 * GB,
    kind: "snapshots",
  },
  { id: "logs", label: "Logcat", bytes: 3 * GB, kind: "logs" },
  { id: "cache", label: "Image caches", bytes: 13 * GB, kind: "caches" },
  { id: "pinned", label: "Pinned artifacts", bytes: 5 * GB, kind: "artifacts", disabledReason: "Pinned runs stay." },
]

describe("cleanup math", () => {
  test("totals only selected, enabled, sane sizes", () => {
    expect(cleanupTotal(items, ["snap", "logs"])).toBe(25 * GB)
    expect(cleanupTotal(items, ["pinned"])).toBe(0)
    expect(cleanupTotal([{ id: "x", label: "x", bytes: Number.NaN }], ["x"])).toBe(0)
    expect(safeBytes(-1)).toBe(0)
    expect(safeBytes(Number.POSITIVE_INFINITY)).toBe(0)
  })
})

describe("StorageCleanup", () => {
  test("selects every enabled item by default and totals them", () => {
    const markup = html(<StorageCleanup items={items} onCleanUp={noop} />)
    expect(markup).toContain('data-slot="storage-cleanup"')
    expect(markup.match(/data-slot="storage-cleanup-item"/g)?.length).toBe(4)
    expect(markup).toContain("38 GB in 3 items")
    expect(markup).toContain("22 GB")
    expect(markup).toContain("Pinned runs stay.")
    expect(markup.match(/role="checkbox"[^>]*aria-checked="true"/g)?.length).toBe(4)
    expect(markup).toContain('data-slot="inline-confirm-trigger"')
    expect(markup).toContain(">Clean up<")
  })

  test("controlled selection ignores disabled and unknown ids and shows a partial select-all", () => {
    const markup = html(<StorageCleanup items={items} selected={["logs", "pinned", "ghost"]} onCleanUp={noop} />)
    expect(markup).toContain("3 GB in 1 item")
    expect(markup).toContain('aria-checked="mixed"')
  })

  test("nothing selected disables the button", () => {
    const markup = html(<StorageCleanup items={items} selected={[]} onCleanUp={noop} />)
    expect(markup).toMatch(/data-slot="inline-confirm-trigger"[^>]*disabled=""/)
  })

  test("running shows progress, busy and the confirm pair", () => {
    const markup = html(<StorageCleanup items={items} status="running" progress={0.4} onCleanUp={noop} />)
    expect(markup).toContain('role="progressbar"')
    expect(markup).toContain('aria-valuenow="0.4"')
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain("Cleaning up…")
    expect(markup).toContain('aria-busy="true"')
    const unknown = html(<StorageCleanup items={items} status="running" progress={Number.NaN} onCleanUp={noop} />)
    expect(unknown).toContain('data-state="indeterminate"')
  })

  test("done and error are announced", () => {
    expect(html(<StorageCleanup items={items} status="done" freedBytes={38 * GB} onCleanUp={noop} />)).toMatch(
      /role="status"[^>]*>Freed 38 GB\.</,
    )
    const failed = html(<StorageCleanup items={items} status="error" error="The disk is busy." onCleanUp={noop} />)
    expect(failed).toContain("The disk is busy.")
    expect(failed).toContain("text-danger")
    expect(html(<StorageCleanup items={items} status="error" onCleanUp={noop} />)).toContain("Cleanup failed.")
  })

  test("loading, empty, capped and a disabled reason", () => {
    expect(html(<StorageCleanup items={[]} loading onCleanUp={noop} />)).toContain("storage-cleanup-loading")
    expect(html(<StorageCleanup items={[]} onCleanUp={noop} />)).toContain("Nothing to clean up.")
    const capped = html(<StorageCleanup items={items} maxItems={2} onCleanUp={noop} />)
    expect(capped.match(/data-slot="storage-cleanup-item"/g)?.length).toBe(2)
    expect(capped).toContain("2 more not shown and not cleaned up")
    expect(capped).not.toContain("Show more")
    const paged = html(<StorageCleanup items={items} maxItems={2} hasMore onLoadMore={noop} onCleanUp={noop} />)
    expect(paged).toContain(">Show more<")
    const off = html(<StorageCleanup items={items} disabledReason="A backup is running." onCleanUp={noop} />)
    expect(off).toContain("A backup is running.")
    expect(off).toMatch(/data-slot="inline-confirm-trigger"[^>]*disabled=""/)
    const reason = /<p id="([^"]+)" data-slot="storage-cleanup-reason"/.exec(off)?.[1]
    expect(reason).toBeDefined()
    expect(off).toMatch(new RegExp(`data-slot="inline-confirm-trigger"[^>]*aria-describedby="${reason}"`))
  })

  test("labels translate and hostile text stays text", () => {
    const markup = html(
      <StorageCleanup
        items={[{ id: "h", label: hostile, description: hostile, bytes: 1 }]}
        title={hostile}
        onCleanUp={noop}
        labels={{ cleanUp: "Aufräumen" }}
      />,
    )
    expect(markup).toContain(">Aufräumen<")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("CleanupNotice", () => {
  test("a button with the message and the action", () => {
    const markup = html(<CleanupNotice message="Disk is 81% full" onClick={noop} />)
    expect(markup).toMatch(/^<button data-slot="cleanup-notice" type="button"/)
    expect(markup).toContain("Disk is 81% full")
    expect(markup).not.toContain('truncate" title=')
    expect(markup).toContain("[overflow-wrap:anywhere]")
    expect(markup).toContain(">Clean up<")
    expect(html(<CleanupNotice message={hostile} actionLabel="Libérer" />)).not.toContain("<img")
  })
})
