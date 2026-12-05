import { describe, expect, mock, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { DeleteFilesDialog } from "./delete-files-dialog"
import { fileActionItems, FileActionsMenu, fileActionsMenuLabels, type FileAction } from "./file-actions-menu"
import { entryActions, FileBrowser, FileList } from "./file-browser"
import type { FileEntry } from "./file-model"
import { baseNameEnd, RenameDialog, renameProblem } from "./rename-dialog"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const trigger = <button type="button">Open</button>
const noop = () => {}
const now = Date.UTC(2026, 11, 5, 12)
const hostile = "<img src=x onerror=alert(1)>‮gpj.exe"

const note: FileEntry = { id: "f1", name: "notes.txt", kind: "text", size: 120, modifiedAt: now }
const folder: FileEntry = { id: "d1", name: "Documents", kind: "folder" }

describe("fileActionItems", () => {
  test("keeps the canonical order, separates delete and passes the entry id", () => {
    const onAction = mock((_action: FileAction, _id: string) => {})
    const items = fileActionItems("f1", ["delete", "copy", "download"], ["copy"], onAction, fileActionsMenuLabels)
    expect(items.map((item) => item.id)).toEqual(["download", "copy", "delete"])
    expect(items.map((item) => item.disabled)).toEqual([false, true, false])
    expect(items[2]?.tone).toBe("danger")
    expect(items[2]?.separated).toBe(true)
    items[2]?.onSelect()
    expect(onAction).toHaveBeenCalledWith("delete", "f1")
  })

  test("delete alone is not separated and unknown actions are dropped", () => {
    const items = fileActionItems("f1", ["delete", "format" as FileAction], [], noop, fileActionsMenuLabels)
    expect(items.map((item) => item.id)).toEqual(["delete"])
    expect(items[0]?.separated).toBe(false)
  })
})

describe("FileActionsMenu", () => {
  test("names its trigger after the entry", () => {
    const markup = html(<FileActionsMenu entryId="f1" name={hostile} onAction={noop} />)
    expect(markup).toContain('data-slot="file-actions-menu"')
    expect(markup).toContain('aria-haspopup="menu"')
    expect(markup).not.toContain("<img src=x")
    expect(markup).toContain("More for &lt;img")
  })

  test("renders nothing without actions", () => {
    expect(html(<FileActionsMenu entryId="f1" name="a" actions={[]} onAction={noop} />)).toBe("")
  })
})

describe("entryActions", () => {
  test("defaults depend on the kind and need a callback", () => {
    expect(entryActions(folder, undefined, noop)).toContain("open")
    expect(entryActions(folder, undefined, noop)).not.toContain("download")
    expect(entryActions(note, undefined, noop)).toContain("download")
    expect(entryActions(note, ["copy"], undefined)).toEqual([])
    expect(entryActions(note, (entry) => (entry.kind === "text" ? ["rename"] : []), noop)).toEqual(["rename"])
  })

  test("FileList shows a menu per row only with onAction", () => {
    expect(html(<FileList label="Files" entries={[note, folder]} now={now} />)).not.toContain("file-actions-menu")
    const markup = html(<FileBrowser label="Files" entries={[note, folder]} now={now} onAction={noop} />)
    expect(markup.match(/data-slot="file-actions-menu"/g)?.length).toBe(2)
    expect(markup).toContain('aria-label="More for notes.txt"')
  })
})

describe("renameProblem", () => {
  test.each([
    ["notes.txt", null, "unchanged"],
    [" notes.txt ", null, "unchanged"],
    ["Notes.txt", null, null],
    ["ideas.txt", null, null],
    ["Photos", null, "exists"],
    ["photos ", null, "exists"],
    ["", null, "empty"],
    ["a/b", null, "invalid"],
    ["bidi‮gpj.exe", null, "invalid"],
    ["x".repeat(256), null, "tooLong"],
  ] as const)("%j", (draft, _unused, problem) => {
    expect(renameProblem(draft, "notes.txt", ["notes.txt", "Photos"])).toBe(problem)
  })

  test("a case-only rename of the entry itself is allowed", () => {
    expect(renameProblem("NOTES.TXT", "notes.txt", ["notes.txt"])).toBeNull()
  })
})

describe("baseNameEnd", () => {
  test.each([
    ["notes.txt", false, 5],
    ["archive.tar.gz", false, 11],
    [".env", false, 4],
    ["README", false, 6],
    ["my.folder", true, 9],
  ] as const)("%j folder=%j ends at %j", (name, isFolder, end) => {
    expect(baseNameEnd(name, isFolder)).toBe(end)
  })
})

describe("dialogs render closed without a portal", () => {
  test("RenameDialog and DeleteFilesDialog render only their triggers", () => {
    expect(html(<RenameDialog name="a.txt" onRename={noop} trigger={trigger} />)).toContain(">Open<")
    expect(
      html(<DeleteFilesDialog items={[{ id: "a", name: "a.txt" }]} onConfirm={noop} trigger={trigger} />),
    ).toContain(">Open<")
  })
})
