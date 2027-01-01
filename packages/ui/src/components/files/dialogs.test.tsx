import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { sameSelection, selectionPath } from "./copy-move-dialog"
import { FileBrowser, FileGrid } from "./file-browser"
import type { FileEntry } from "./file-model"
import { checkFolderName } from "./folder-name"
import { columnsFromTops, moveGridIndex } from "./grid-keys"
import type { StorageRoot } from "./storage-tree"
import { uploadProgress } from "./upload-dialog"

const html = (node: ReactNode) => renderToStaticMarkup(node)

describe("checkFolderName", () => {
  test.each([
    ["", "empty"],
    ["   ", "empty"],
    ["Receipts", null],
    ["  Receipts  ", null],
    ["a/b", "invalid"],
    ["a\\b", "invalid"],
    ["trip: day 1", "invalid"],
    ["what?", "invalid"],
    [".", "invalid"],
    ["..", "invalid"],
    ["name.", "invalid"],
    ["tab\there", "invalid"],
    ["bidi‮gpj.exe", "invalid"],
    ["x".repeat(256), "tooLong"],
    ["x".repeat(255), null],
    ["photos", "exists"],
    ["PHOTOS ", "exists"],
  ] as const)("%j is %j", (name, problem) => {
    expect(checkFolderName(name, ["Photos", "Documents"])).toBe(problem)
  })

  test("an oversized hostile name is rejected without scanning forever", () => {
    expect(checkFolderName("a:b?", ["A:B?"], "any")).toBeNull()
    expect(checkFolderName("a:b?", ["a:b?"], "any")).toBe("exists")
    expect(checkFolderName("a/b", [], "any")).toBe("invalid")
    expect(checkFolderName("..", [], "any")).toBe("invalid")
    expect(checkFolderName("<script>".repeat(100_000))).toBe("tooLong")
  })
})

describe("moveGridIndex", () => {
  const bounds = { count: 10, columns: 4, pageRows: 2 }
  test.each([
    [0, "ArrowRight", false, 1],
    [3, "ArrowRight", false, 3],
    [1, "ArrowLeft", true, 2],
    [2, "ArrowRight", true, 1],
    [1, "ArrowDown", false, 5],
    [6, "ArrowDown", false, 9],
    [9, "ArrowUp", false, 5],
    [5, "Home", false, 4],
    [5, "End", false, 7],
    [8, "End", false, 9],
    [1, "PageDown", false, 9],
    [9, "PageUp", false, 1],
  ] as const)("from %d with %s (rtl %s) goes to %d", (from, key, rtl, to) => {
    expect(moveGridIndex(from, { key, rtl }, bounds)).toBe(to)
  })

  test("ctrl jumps to the ends", () => {
    expect(moveGridIndex(5, { key: "Home", ctrlKey: true }, bounds)).toBe(0)
    expect(moveGridIndex(5, { key: "End", metaKey: true }, bounds)).toBe(9)
  })

  test("ignores other keys and empty grids", () => {
    expect(moveGridIndex(0, { key: "a" }, bounds)).toBeNull()
    expect(moveGridIndex(0, { key: "ArrowDown" }, { count: 0, columns: 4 })).toBeNull()
  })

  test("survives nonsense bounds", () => {
    expect(moveGridIndex(Number.NaN, { key: "ArrowRight" }, { count: 3, columns: Number.POSITIVE_INFINITY })).toBe(0)
    expect(moveGridIndex(99, { key: "ArrowLeft" }, { count: 3, columns: 0 })).toBe(2)
  })

  test("columnsFromTops counts the first row", () => {
    expect(columnsFromTops([0, 0, 0, 120, 120])).toBe(3)
    expect(columnsFromTops([])).toBe(1)
    expect(columnsFromTops([5])).toBe(1)
  })
})

describe("FileGrid roving focus", () => {
  const entries: FileEntry[] = [
    { id: "a", name: "a.txt", kind: "text", size: 1 },
    { id: "b", name: "b.txt", kind: "text", size: 2 },
    { id: "c", name: "c.txt", kind: "text", size: 3 },
  ]

  test("only the selected cell is in the tab order", () => {
    const markup = html(<FileGrid label="Files" entries={entries} selectedId="b" onCheckedIdsChange={() => {}} />)
    expect(markup.match(/tabindex="0"/g)?.length).toBe(1)
    const options = [...markup.matchAll(/<div role="option"[^>]*>/g)].map((match) => match[0])
    expect(options.map((option) => option.includes('tabindex="0"'))).toEqual([false, true, false])
  })

  test("falls back to the first cell and applies fixed columns", () => {
    const markup = html(<FileBrowser label="Files" view="grid" entries={entries} now={0} columns={3} />)
    expect(markup).toContain('data-columns="3"')
    expect(markup).toContain("grid-template-columns:repeat(3, minmax(0, 1fr))")
    expect(markup.indexOf('tabindex="0"')).toBeLessThan(markup.indexOf("b.txt"))
  })
})

describe("copy and move helpers", () => {
  const roots: StorageRoot[] = [
    { id: "shared", label: "Shared folder", folders: [{ id: "docs", name: "Documents" }] },
    { id: "phone", label: "Phone" },
  ]

  test("sameSelection treats a missing folder as the root", () => {
    expect(sameSelection({ rootId: "shared" }, { rootId: "shared", folderId: undefined })).toBe(true)
    expect(sameSelection({ rootId: "shared" }, { rootId: "shared", folderId: "docs" })).toBe(false)
    expect(sameSelection(null, { rootId: "shared" })).toBe(false)
  })

  test("selectionPath names the root and folder", () => {
    expect(selectionPath(roots, { rootId: "shared", folderId: "docs" })).toBe("Shared folder / Documents")
    expect(selectionPath(roots, { rootId: "phone" })).toBe("Phone")
    expect(selectionPath(roots, { rootId: "missing" })).toBeNull()
    expect(selectionPath(roots, { rootId: "shared", folderId: "missing" })).toBeNull()
  })

  test("uploadProgress counts done and busy items", () => {
    expect(
      uploadProgress([
        { id: "1", name: "a", status: "done" },
        { id: "2", name: "b", status: "uploading" },
        { id: "3", name: "c", status: "error" },
      ]),
    ).toEqual({ done: 1, total: 3, busy: true })
    expect(uploadProgress([])).toEqual({ done: 0, total: 0, busy: false })
  })
})
