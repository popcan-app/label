import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Breadcrumbs } from "./breadcrumbs"
import { BulkBar } from "./bulk-bar"
import { FileBrowser, FileGrid, FileList, gridKeyShortcuts } from "./file-browser"
import { FileIcon, FileThumb } from "./file-icon"
import type { FileEntry } from "./file-model"
import { FilePreview } from "./file-preview"
import { StorageTree, type StorageRoot } from "./storage-tree"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const notice = <p>Asleep notice</p>
const listError = <p>Could not list</p>
const noop = () => {}
const now = Date.UTC(2026, 11, 4, 15, 0)
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>‮gpj.exe"

const entries: FileEntry[] = [
  {
    id: "f1",
    name: "shopping-list.md",
    kind: "text",
    size: 1200,
    modifiedAt: Date.UTC(2026, 11, 4, 14, 10),
    madeBy: { kind: "agent", label: "Built-in agent" },
  },
  { id: "d1", name: "Documents", kind: "folder" },
  { id: "i1", name: "passport-scan.jpg", kind: "image", size: 1_820_000, sensitive: true },
  { id: "s1", name: "Android", kind: "folder", system: true },
]

const roots: StorageRoot[] = [
  {
    id: "shared",
    label: "Shared folder",
    subtitle: "Synced to all devices",
    used: 38 * 1024 ** 3,
    total: 200 * 1024 ** 3,
    folders: [
      { id: "docs", name: "Documents" },
      { id: "android", name: "Android", system: true },
    ],
  },
  { id: "tablet", label: "Tablet 11″", used: 60, total: 64, folders: [{ id: "dl", name: "Download" }] },
]

describe("StorageTree", () => {
  test("a root tone tints its icon", () => {
    const tinted = [
      { id: "shared", label: "Shared folder", icon: <i />, tone: "primary" as const },
      { id: "x", label: "X", icon: <i /> },
    ]
    const markup = html(<StorageTree label="Storage" roots={tinted} onSelect={noop} />)
    expect(markup).toContain('data-tone="primary"')
    expect(markup).toContain('data-tone="muted"')
    expect(markup).toContain("bg-primary-soft")
  })

  test("expands the selected root, hides system folders and shows usage", () => {
    const markup = html(<StorageTree label="Storage" roots={roots} selected={{ rootId: "shared" }} onSelect={noop} />)
    expect(markup).toContain('<nav data-slot="storage-tree" aria-label="Storage"')
    expect(markup.match(/data-slot="storage-tree-root"/g)?.length).toBe(2)
    expect(markup).toContain('data-slot="storage-tree-folders"')
    expect(markup).toContain(">Documents<")
    expect(markup).not.toContain(">Android<")
    expect(markup.match(/aria-expanded="true"/g)?.length).toBe(1)
    expect(markup.match(/aria-expanded="false"/g)?.length).toBe(1)
    expect(markup.match(/aria-current="page"/g)?.length).toBe(1)
    expect(markup).toContain('role="meter"')
    expect(markup).toContain("38 GB of 200 GB")
    expect(markup).toContain('data-tone="warn"')
  })

  test("shows system folders on request and marks a selected folder", () => {
    const markup = html(
      <StorageTree
        label="Storage"
        roots={roots}
        selected={{ rootId: "shared", folderId: "android" }}
        showSystem
        onSelect={noop}
      />,
    )
    expect(markup).toContain(">Android<")
    expect(markup).toMatch(/data-slot="storage-tree-folder" data-system="true" aria-current="page"/)
  })

  test("roots that share a section have one heading, and what is away stays there and can be opened", () => {
    const places: StorageRoot[] = [
      { id: "phone", label: "Phone" },
      { id: "main", label: "Main disk", section: "On your server" },
      {
        id: "big",
        label: "Big disk",
        section: "On your server",
        away: true,
        menu: <button type="button">Menu of Big disk</button>,
        folders: [{ id: "films", name: "Films", away: true, menu: <button type="button">Menu of Films</button> }],
      },
    ]
    const markup = html(
      <StorageTree label="Places" roots={places} selected={{ rootId: "big", folderId: "films" }} onSelect={noop} />,
    )
    expect(markup.match(/data-slot="storage-tree-section"/g)?.length).toBe(1)
    expect(markup.indexOf("On your server")).toBeGreaterThan(markup.indexOf("Phone"))
    expect(markup.match(/data-away="true"/g)?.length).toBe(2)
    expect(markup).not.toContain('disabled=""')
    expect(markup).toContain("Menu of Big disk")
    expect(markup).toContain("Menu of Films")
  })

  test("caps folders and says how many are hidden", () => {
    const many: StorageRoot = {
      id: "m",
      label: "Many",
      folders: Array.from({ length: 30 }, (_, index) => ({ id: `f${index}`, name: `Folder ${index}` })),
    }
    const markup = html(
      <StorageTree label="Storage" roots={[many]} selected={{ rootId: "m" }} maxFolders={5} onSelect={noop} />,
    )
    expect(markup.match(/data-slot="storage-tree-folder"/g)?.length).toBe(5)
    expect(markup).toContain("25 more")
  })
})

describe("Breadcrumbs", () => {
  test("segments are buttons and the last is the current location", () => {
    const segments = ["Shared folder", "Photos", "2026", "December", "Trip"].map((label) => ({ id: label, label }))
    const markup = html(<Breadcrumbs segments={segments} onNavigate={noop} />)
    expect(markup).toContain('<nav data-slot="breadcrumbs" aria-label="Path"')
    expect(markup).toContain("<ol")
    expect(markup.match(/data-slot="breadcrumbs-segment"/g)?.length).toBe(4)
    expect(markup.match(/aria-current="location"/g)?.length).toBe(1)
    expect(markup).toMatch(/aria-current="location"[^>]*>Trip</)
    expect(markup).toContain("…")
  })
})

describe("BulkBar", () => {
  test("renders nothing without a selection", () => {
    expect(html(<BulkBar count={0} onClear={noop} />)).toBe("")
    expect(html(<BulkBar count={Number.NaN} onClear={noop} />)).toBe("")
  })

  test("is a single-row labelled toolbar with a live count and compact narrow actions", () => {
    const markup = html(
      <BulkBar count={3} onDownload={noop} onCopy={noop} onMove={noop} onDelete={noop} onClear={noop} />,
    )
    expect(markup).toContain('role="toolbar" aria-label="Selection"')
    expect(markup).toContain("@container/bulk-bar")
    expect(markup).not.toContain("flex-wrap")
    expect(markup).toMatch(/data-slot="bulk-bar-count"[^>]*aria-live="polite"/)
    expect(markup).toContain('<span aria-hidden="true" class="hidden @max-lg/bulk-bar:inline">3</span>')
    expect(markup).toContain('<span class="@max-lg/bulk-bar:sr-only">3 selected</span>')
    expect(markup).toContain('<span class="truncate @max-lg/bulk-bar:sr-only">Download</span>')
    expect(markup).toContain('<span class="truncate @max-lg/bulk-bar:sr-only">Copy to…</span>')
    expect(markup).toContain('<span class="truncate @max-lg/bulk-bar:sr-only">Move to…</span>')
    expect(markup).toContain('<span class="truncate @max-lg/bulk-bar:sr-only">Delete</span>')
    expect(markup).toContain('data-variant="danger-ghost"')
    expect(markup).toContain('aria-label="Clear selection"')
  })

  test("leaves out actions without callbacks", () => {
    const markup = html(<BulkBar count={1} onClear={noop} />)
    expect(markup).not.toContain("Download")
    expect(markup).not.toContain("Delete")
  })
})

describe("FileList", () => {
  test("a narrow list gives the room of the dates to the names", () => {
    const markup = html(<FileList label="Files" entries={entries} now={now} />)
    expect(markup).toContain("@container/file-list")
    for (const tag of ["col", "th", "td"]) {
      const cells = markup.match(new RegExp(`<${tag} [^>]*@max-md/file-list:hidden[^>]*>`, "g")) ?? []
      expect([tag, cells.length]).toEqual([tag, tag === "td" ? entries.length : 1])
    }
  })

  test("is a table with sortable headers, checkboxes and made-by marks", () => {
    const markup = html(
      <FileList
        label="Files"
        entries={entries}
        now={now}
        selectedId="f1"
        checkedIds={["d1"]}
        onCheckedIdsChange={noop}
        sort={{ column: "size", direction: "desc" }}
        onSortChange={noop}
      />,
    )
    expect(markup).toContain('<table aria-label="Files"')
    expect(markup).toContain('aria-sort="descending"')
    expect(markup.match(/aria-sort="none"/g)?.length).toBe(2)
    expect(markup.match(/data-slot="file-list-sort"/g)?.length).toBe(3)
    expect(markup).toContain('aria-label="Select all"')
    expect(markup).toContain('aria-label="Select shopping-list.md"')
    expect(markup).toContain('data-state="checked"')
    expect(markup).toMatch(/data-slot="file-list-name" aria-current="true"/)
    expect(markup).toContain('role="img" aria-label="Made by Built-in agent"')
    expect(markup).toContain(">Sensitive<")
    expect(markup).toContain(">14:10<")
    expect(markup).toContain(">1.2 KB<")
  })

  test("without callbacks there are no checkboxes or sort buttons", () => {
    const markup = html(<FileList label="Files" entries={entries} now={now} />)
    expect(markup).not.toContain('role="checkbox"')
    expect(markup).not.toContain("file-list-sort")
    expect(markup).not.toContain("aria-sort")
  })

  test("loading shows skeleton rows and marks the table busy", () => {
    const markup = html(<FileList label="Files" entries={entries} now={now} loading />)
    expect(markup).toContain('aria-busy="true"')
    expect(markup.match(/data-state="loading"/g)?.length).toBe(6)
  })
})

describe("FileGrid", () => {
  test("is one listbox of options with thumbnails for images and icons for the rest", () => {
    const withSrc = entries.map((entry) =>
      entry.id === "i1" ? { ...entry, thumbnailSrc: "https://example.com/t.jpg" } : entry,
    )
    const markup = html(<FileGrid label="Files" entries={withSrc} onCheckedIdsChange={noop} />)
    expect(markup).toContain('role="listbox" aria-label="Files" aria-multiselectable="true"')
    expect(markup.match(/role="option"/g)?.length).toBe(4)
    expect(markup).not.toContain('role="listitem"')
    expect(markup).toContain('src="https://example.com/t.jpg"')
    expect(markup).toContain('alt=""')
    expect(markup).toContain(">Folder<")
  })

  test("keeps one tab stop and no focusable control inside the options", () => {
    const markup = html(
      <FileGrid label="Files" entries={entries} selectedId="d1" onCheckedIdsChange={noop} onAction={noop} />,
    )
    expect(markup.match(/tabindex="0"/g)?.length).toBe(1)
    expect(markup).toMatch(/role="option" data-slot="file-grid-cell" data-kind="folder"[^>]*tabindex="0"/)
    const inner = markup.match(/<(button|input|a)\b[^>]*>/g) ?? []
    expect(inner.length).toBe(12)
    for (const tag of inner) expect(tag).toContain('tabindex="-1"')
    const menus = markup.match(/<button data-slot="file-actions-menu"[^>]*>/g) ?? []
    expect(menus.length).toBe(4)
    for (const tag of menus) expect(tag).toContain('aria-hidden="true"')
  })

  test("selection is aria-selected: checks when checkable, the selected entry otherwise", () => {
    const checkable = html(
      <FileGrid label="Files" entries={entries} selectedId="f1" checkedIds={["d1"]} onCheckedIdsChange={noop} />,
    )
    expect(checkable.match(/aria-selected="true"/g)?.length).toBe(1)
    expect(checkable).toContain('data-kind="folder" data-state="checked" aria-selected="true"')
    expect(checkable).toContain('data-kind="text" data-state="selected" aria-selected="false" aria-current="true"')
    const single = html(<FileGrid label="Files" entries={entries} selectedId="f1" />)
    expect(single).not.toContain("aria-multiselectable")
    expect(single.match(/aria-selected="true"/g)?.length).toBe(1)
    expect(single).not.toContain('aria-current="true"')
  })

  test("announces the context keys the actions allow", () => {
    expect(gridKeyShortcuts(["download", "rename", "delete"])).toBe("Shift+F10 F2 Delete")
    expect(gridKeyShortcuts(["open"])).toBe("Shift+F10")
    expect(gridKeyShortcuts([])).toBeUndefined()
    const markup = html(<FileGrid label="Files" entries={entries.slice(0, 1)} onAction={noop} />)
    expect(markup).toContain('aria-keyshortcuts="Shift+F10 F2 Delete"')
    expect(html(<FileGrid label="Files" entries={entries.slice(0, 1)} />)).not.toContain("aria-keyshortcuts")
  })

  test("checkboxes are hidden from assistive tech and stay hidden until hover, focus or a checked cell", () => {
    const markup = html(<FileGrid label="Files" entries={entries} checkedIds={["d1"]} onCheckedIdsChange={noop} />)
    expect(
      markup.match(/opacity-0 group-hover\/cell:opacity-100 group-has-focus-visible\/cell:opacity-100/g)?.length,
    ).toBe(3)
    expect(markup.match(/group-has-focus-visible\/cell:opacity-100 opacity-100/g)?.length).toBe(1)
    expect(markup.match(/role="checkbox"[^>]*tabindex="-1"/g)?.length).toBe(4)
  })

  test("loading cells are hidden placeholders inside a busy listbox", () => {
    const markup = html(<FileGrid label="Files" entries={entries} loading />)
    expect(markup).toContain('aria-busy="true"')
    expect(markup).not.toContain('role="option"')
    expect(markup.match(/aria-hidden="true" data-slot="file-grid-cell" data-state="loading"/g)?.length).toBe(8)
  })

  test("renders hostile names as text", () => {
    const markup = html(
      <FileGrid label="Files" entries={[{ id: "h", name: hostile, kind: "text", size: 1 }]} onAction={noop} />,
    )
    expect(markup).not.toContain("<script>")
    expect(markup).not.toContain("<img src=x")
    expect(markup).toContain('dir="auto"')
  })

  test("generates a placeholder without a source", () => {
    const markup = html(<FileThumb name="IMG_0412.jpg" />)
    expect(markup).toMatch(/data-slot="file-thumb" data-tone="[a-z]+"/)
    expect(markup).not.toContain("<img")
  })
})

describe("FileBrowser", () => {
  test("filters system entries and sorts folders first", () => {
    const markup = html(<FileBrowser label="Files" entries={entries} now={now} />)
    expect(markup).toContain('data-state="ready"')
    expect(markup).not.toContain(">Android<")
    expect(markup.indexOf(">Documents<")).toBeLessThan(markup.indexOf(">passport-scan.jpg<"))
  })

  test("grid view renders the grid", () => {
    expect(html(<FileBrowser view="grid" label="Files" entries={entries} now={now} />)).toContain(
      'data-slot="file-grid"',
    )
  })

  test("empty and filtered-empty are different states", () => {
    const empty = html(<FileBrowser label="Files" entries={[]} now={now} />)
    expect(empty).toContain('data-state="empty"')
    expect(empty).toContain("No files")
    const filtered = html(<FileBrowser label="Files" entries={entries} query="zzz" now={now} />)
    expect(filtered).toContain('data-state="filtered"')
    expect(filtered).toContain("No matches")
    const onlySystem = html(<FileBrowser label="Files" entries={entries.slice(3)} query="zzz" now={now} />)
    expect(onlySystem).toContain('data-state="empty"')
  })

  test("an asleep device shows its notice above the last listing", () => {
    const markup = html(<FileBrowser label="Files" entries={entries} asleep={notice} now={now} />)
    expect(markup).toContain('data-asleep="true"')
    expect(markup.indexOf("Asleep notice")).toBeLessThan(markup.indexOf("<table"))
  })

  test("error replaces the listing", () => {
    const markup = html(<FileBrowser label="Files" entries={entries} error={listError} now={now} />)
    expect(markup).toContain('data-state="error"')
    expect(markup).not.toContain("<table")
  })

  test("pages and caps the rows", () => {
    const many: FileEntry[] = Array.from({ length: 45 }, (_, index) => ({
      id: `p${index}`,
      name: `IMG_${String(index).padStart(3, "0")}.jpg`,
      kind: "image",
      size: 100,
    }))
    const paged = html(
      <FileBrowser label="Files" entries={many} now={now} paging={{ page: 2, pageSize: 20, onPageChange: noop }} />,
    )
    expect(paged.match(/data-slot="file-list-row"/g)?.length).toBe(20)
    expect(paged).toContain(">IMG_020.jpg<")
    expect(paged).toContain("21–40 of 45")
    const capped = html(<FileBrowser label="Files" entries={many} now={now} maxItems={10} />)
    expect(capped.match(/data-slot="file-list-row"/g)?.length).toBe(10)
    expect(capped).toContain("Showing 10 of 45")
    expect(paged).not.toContain("file-browser-capped")
  })
})

describe("FilePreview", () => {
  const text = entries[0] as FileEntry
  const editing = {
    draft: "# Draft",
    onDraftChange: noop,
    onEdit: noop,
    onSave: noop,
    onCancel: noop,
  }

  test("empty state without an entry", () => {
    const markup = html(<FilePreview entry={null} now={now} />)
    expect(markup).toContain('data-state="empty"')
    expect(markup).toContain("Nothing selected")
  })

  test("text shows contents and an Edit button", () => {
    const markup = html(
      <FilePreview
        entry={text}
        now={now}
        text="- Milk"
        textEditing={{ ...editing, editing: false }}
        location="Shared folder/"
        agentAccess="Can read and write"
      />,
    )
    expect(markup).toContain('data-state="viewing"')
    expect(markup).toContain("<pre")
    expect(markup).toContain("- Milk")
    expect(markup).toContain(">Edit<")
    expect(markup).toContain("<dl")
    expect(markup).toContain("Shared folder/")
    expect(markup).toContain("Built-in agent")
    expect(markup).toContain("Can read and write")
  })

  test("editing shows a labelled textarea with Save and Cancel", () => {
    const markup = html(
      <FilePreview entry={text} now={now} text="- Milk" textEditing={{ ...editing, editing: true }} />,
    )
    expect(markup).toContain('data-state="editing"')
    expect(markup).toContain('<textarea data-slot="file-preview-editor" aria-label="File contents"')
    expect(markup).toContain("# Draft")
    expect(markup).toContain(">Save<")
    expect(markup).toContain(">Cancel<")
    expect(markup).not.toContain(">Edit<")
  })

  test("sensitive images show the notice", () => {
    const markup = html(<FilePreview entry={entries[2]} now={now} sensitiveNotice="Looks like an ID document." />)
    expect(markup).toContain('role="note"')
    expect(markup).toContain("Looks like an ID document.")
    expect(markup).toContain('role="img" aria-label="passport-scan.jpg"')
  })

  test("a file that can be opened has its own button for it", () => {
    const file = { id: "a", name: "notes.txt", kind: "text" as const, size: 1 }
    expect(html(<FilePreview entry={file} now={now} onOpen={noop} />)).toContain(">Open<")
    expect(html(<FilePreview entry={file} now={now} />)).not.toContain(">Open<")
  })

  test("apk, audio, pdf and folder bodies", () => {
    const apk = html(
      <FilePreview
        entry={{ id: "a", name: "testshop.apk", kind: "apk", size: 1 }}
        now={now}
        apk={{ appName: "Test Shop", packageName: "com.example.testshop", onInstall: noop }}
      />,
    )
    expect(apk).toContain("com.example.testshop")
    expect(apk).toContain("Install on…")
    const audio = html(
      <FilePreview
        entry={{ id: "b", name: "call.m4a", kind: "audio" }}
        now={now}
        audio={{ durationText: "0:52", onPlayToggle: noop }}
      />,
    )
    expect(audio).toContain('aria-label="Play"')
    expect(audio).not.toContain("aria-pressed")
    expect(audio).toContain("0:52")
    const pdf = html(
      <FilePreview entry={{ id: "c", name: "a.pdf", kind: "pdf" }} now={now} pdfPageText="Page 1 of 3" />,
    )
    expect(pdf).toContain('data-slot="file-preview-pdf"')
    expect(pdf).toContain("Page 1 of 3")
    const folder = html(
      <FilePreview
        entry={{ id: "d", name: "Scans", kind: "folder" }}
        now={now}
        folderItemsText="2 items"
        onOpen={noop}
        onDownload={noop}
      />,
    )
    expect(folder).toContain("2 items")
    expect(folder).toContain(">Open<")
    expect(folder).not.toContain("Download")
  })
})

describe("FilePreview options", () => {
  test("loading replaces the body and blocks editing", () => {
    const markup = html(
      <FilePreview
        entry={entries[0]}
        now={now}
        loading
        text="- Milk"
        textEditing={{ draft: "", editing: true, onDraftChange: noop, onEdit: noop, onSave: noop, onCancel: noop }}
      />,
    )
    expect(markup).toContain('data-state="loading"')
    expect(markup).toContain('data-slot="file-preview-loading" aria-busy="true"')
    expect(markup).not.toContain("<textarea")
    expect(markup).not.toContain("- Milk")
  })

  test("formatDate overrides the built-in date text", () => {
    const markup = html(<FilePreview entry={entries[0]} now={now} formatDate={() => "custom date"} />)
    expect(markup).toContain("custom date")
    expect(markup).not.toContain("14:10")
  })
})

describe("FileList images", () => {
  test("image rows show a thumbnail instead of the kind icon", () => {
    const markup = html(<FileList label="Files" entries={entries.slice(2, 3)} now={now} />)
    expect(markup).toContain('data-slot="file-thumb"')
    expect(markup).not.toContain('data-slot="file-icon"')
  })
})

describe("FileIcon badges", () => {
  test("shows four-letter text extensions whole in smaller type and omits longer ones", () => {
    const yaml = html(<FileIcon name="compose.yaml" kind="text" />)
    expect(yaml).toContain(">YAML<")
    expect(yaml).toContain("calc(var(--text-2xs)*0.62)")
    const txt = html(<FileIcon name="trip.txt" kind="text" />)
    expect(txt).toContain(">TXT<")
    expect(txt).toContain("calc(var(--text-2xs)*0.75)")
    const long = html(<FileIcon name="notes.markdown" kind="text" />)
    expect(long).not.toContain("MAR")
    expect(long).not.toContain("bottom-0.5")
  })
})

describe("Hostile text", () => {
  test("names, contents and labels are escaped", () => {
    const evil: FileEntry = { id: hostile, name: hostile, kind: "text", madeBy: { kind: "skill", label: hostile } }
    const markup = html(
      <>
        <FileBrowser label={hostile} entries={[evil]} now={now} onCheckedIdsChange={noop} />
        <FileBrowser view="grid" label={hostile} entries={[evil]} now={now} />
        <FilePreview entry={evil} now={now} text={hostile} location={hostile} />
        <Breadcrumbs segments={[{ id: hostile, label: hostile }]} onNavigate={noop} />
        <StorageTree
          label={hostile}
          roots={[{ id: hostile, label: hostile, folders: [{ id: hostile, name: hostile }] }]}
          selected={{ rootId: hostile }}
          onSelect={noop}
        />
        <FileIcon name={hostile} kind="text" />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain('dir="auto"')
  })
})
