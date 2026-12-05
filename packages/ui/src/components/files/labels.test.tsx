import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  Breadcrumbs,
  breadcrumbsLabels,
  BulkBar,
  bulkBarLabels,
  copyMoveDialogLabels,
  deleteFilesDialogLabels,
  FileActionsMenu,
  fileActionsMenuLabels,
  FileBrowser,
  fileBrowserLabels,
  FilePreview,
  filePreviewLabels,
  newFolderDialogLabels,
  renameDialogLabels,
  StorageTree,
  storageTreeLabels,
  uploadDialogLabels,
  type FileEntry,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const now = Date.UTC(2026, 11, 5, 12)

const consts: Record<string, unknown> = {
  breadcrumbsLabels,
  bulkBarLabels,
  copyMoveDialogLabels,
  deleteFilesDialogLabels,
  fileActionsMenuLabels,
  fileBrowserLabels,
  filePreviewLabels,
  newFolderDialogLabels,
  renameDialogLabels,
  storageTreeLabels,
  uploadDialogLabels,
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

const note: FileEntry = { id: "f1", name: "notes.txt", kind: "text", size: 120, modifiedAt: now }

describe("files labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<Breadcrumbs segments={[{ id: "root", label: "Phone" }]} onNavigate={noop} />)).toContain(
      `aria-label="${breadcrumbsLabels.label}"`,
    )
    expect(html(<BulkBar count={2} onClear={noop} />)).toContain(bulkBarLabels.countText(2))
    expect(html(<FileBrowser label="Files" entries={[]} now={now} />)).toContain(fileBrowserLabels.empty)
    expect(html(<FileBrowser label="Files" entries={[note]} now={now} onCheckedIdsChange={noop} />)).toContain(
      fileBrowserLabels.selectText(note),
    )
    expect(html(<FilePreview entry={null} now={now} />)).toContain(filePreviewLabels.empty)
    expect(
      html(<FilePreview entry={{ id: "d", name: "Scans", kind: "folder" }} now={now} folderItemCount={2} />),
    ).toContain(filePreviewLabels.folderItems(2))
    expect(html(<FileActionsMenu entryId={note.id} name={note.name} onAction={noop} />)).toContain(
      fileActionsMenuLabels.trigger(note.name),
    )
    expect(fileBrowserLabels.itemCount(1)).toBe("1 item")
    expect(fileBrowserLabels.itemCount(3)).toBe("3 items")
    expect(
      html(
        <StorageTree
          label="Storage"
          roots={[{ id: "phone", label: "Phone", folders: [{ id: "dcim", name: "DCIM" }] }]}
          onSelect={noop}
        />,
      ),
    ).toContain(storageTreeLabels.expandLabel({ id: "phone", label: "Phone" }))
  })
})
