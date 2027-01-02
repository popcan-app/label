import { describe, expect, test } from "bun:test"
import {
  clampPeaks,
  collapseSegments,
  compareFiles,
  extensionBadge,
  fileExtension,
  fileKindOf,
  filterFiles,
  formatModified,
  formatSize,
  placeholderTone,
  placeholderTones,
  sortFiles,
  waveformPeaks,
  type FileEntry,
  type FileKind,
} from "./file-model"

const now = Date.UTC(2026, 11, 4, 15, 0)

describe("fileExtension and fileKindOf", () => {
  const cases: [string, string, FileKind][] = [
    ["shopping-list.md", "md", "text"],
    ["IMG_0412.JPG", "jpg", "image"],
    ["statement.pdf", "pdf", "pdf"],
    ["testshop-0.9.0.apk", "apk", "apk"],
    ["call.m4a", "m4a", "audio"],
    ["clip.mp4", "mp4", "video"],
    ["backup.tar.gz", "gz", "archive"],
    ["README", "", "other"],
    [".bashrc", "", "other"],
    ["dir/.hidden", "", "other"],
    ["trailing.", "", "other"],
    ["", "", "other"],
    ["weird.p df", "", "other"],
    ["name.verylongextensionthatkeepsgoing", "", "other"],
    ["bidi‮gpj.exe", "exe", "other"],
    ["fake.png‮", "", "other"],
    ["<img src=x>.html", "html", "text"],
    ["data.toString", "tostring", "other"],
  ]
  test.each(cases)("%p", (name, extension, kind) => {
    expect(fileExtension(name)).toBe(extension)
    expect(fileKindOf(name)).toBe(kind)
  })

  test("prototype keys never map to a kind", () => {
    expect(fileKindOf("a.constructor")).toBe("other")
    expect(fileKindOf("a.__proto__")).toBe("other")
  })

  test("scans a bounded tail of huge names", () => {
    const name = `${"a".repeat(1_000_000)}.txt`
    expect(fileKindOf(name)).toBe("text")
    expect(fileKindOf("x".repeat(1_000_000))).toBe("other")
  })

  test("badge shows up to four upper-case characters whole and drops longer ones", () => {
    expect(extensionBadge("compose.yaml")).toBe("YAML")
    expect(extensionBadge("index.json")).toBe("JSON")
    expect(extensionBadge("notes.markdown")).toBe("")
    expect(extensionBadge("trip.txt")).toBe("TXT")
    expect(extensionBadge("README")).toBe("")
  })
})

describe("formatSize", () => {
  const cases: [number | undefined, string][] = [
    [undefined, "—"],
    [Number.NaN, "—"],
    [-1, "—"],
    [Infinity, "—"],
    [0, "0 B"],
    [1200, "1.2 KB"],
    [48 * 1024, "48 KB"],
    [42_800 * 1024, "42 MB"],
    [1.5 * 1024 ** 3, "1.5 GB"],
  ]
  test.each(cases)("%p → %p", (bytes, shown) => {
    expect(formatSize(bytes)).toBe(shown)
  })
})

describe("formatModified", () => {
  const cases: [number | undefined, number, string][] = [
    [Date.UTC(2026, 11, 4, 14, 10), 0, "14:10"],
    [Date.UTC(2026, 11, 4, 1, 5), 0, "01:05"],
    [Date.UTC(2026, 11, 3, 23, 0), 0, "Yesterday"],
    [Date.UTC(2026, 11, 3, 23, 0), 120, "01:00"],
    [Date.UTC(2026, 11, 1, 9, 0), 0, "Dec 1"],
    [Date.UTC(2025, 9, 2, 9, 0), 0, "Oct 2, 2025"],
    [undefined, 0, "—"],
    [Number.NaN, 0, "—"],
    [1e20, 0, "—"],
  ]
  test.each(cases)("%p offset %p → %p", (at, offsetMinutes, shown) => {
    expect(formatModified(at, { now, offsetMinutes })).toBe(shown)
  })

  test("a broken offset or now still formats deterministically", () => {
    const at = Date.UTC(2026, 11, 4, 14, 10)
    expect(formatModified(at, { now, offsetMinutes: Number.NaN })).toBe("14:10")
    expect(formatModified(at, { now, offsetMinutes: 100_000 })).toBe(formatModified(at, { now, offsetMinutes: 840 }))
    expect(formatModified(at, { now: Number.NaN })).toBe("Dec 4, 2026")
  })
})

const file = (id: string, name: string, extra: Partial<FileEntry> = {}): FileEntry => ({
  id,
  name,
  kind: extra.kind ?? fileKindOf(name),
  ...extra,
})

describe("compareFiles and sortFiles", () => {
  const entries = [
    file("1", "b.txt", { size: 10, modifiedAt: 3 }),
    file("2", "Photos", { kind: "folder" }),
    file("3", "a.txt", { size: 30, modifiedAt: 1 }),
    file("4", "file10.txt", { size: 10, modifiedAt: 2 }),
    file("5", "file2.txt", { modifiedAt: Number.NaN }),
    file("6", "Documents", { kind: "folder" }),
  ]

  test("folders come first, names sort naturally", () => {
    expect(sortFiles(entries).map((entry) => entry.name)).toEqual([
      "Documents",
      "Photos",
      "a.txt",
      "b.txt",
      "file2.txt",
      "file10.txt",
    ])
  })

  test("size sorts with missing sizes last and a name tie-break", () => {
    expect(sortFiles(entries, { column: "size", direction: "asc" }).map((entry) => entry.id)).toEqual([
      "6",
      "2",
      "1",
      "4",
      "3",
      "5",
    ])
  })

  test("descending keeps folders first and the tie-break ascending", () => {
    expect(sortFiles(entries, { column: "size", direction: "desc" }).map((entry) => entry.id)).toEqual([
      "6",
      "2",
      "5",
      "3",
      "1",
      "4",
    ])
  })

  test("modified sorts by time", () => {
    expect(sortFiles(entries, { column: "modified", direction: "asc" }).map((entry) => entry.id)).toEqual([
      "6",
      "2",
      "3",
      "4",
      "1",
      "5",
    ])
  })

  test("equal names fall back to case, then id", () => {
    const twins = [file("b", "Note.md"), file("a", "note.md"), file("c", "note.md")]
    expect(sortFiles(twins).map((entry) => entry.id)).toEqual(["b", "a", "c"])
    expect(compareFiles(twins[1] as FileEntry, twins[1] as FileEntry)).toBe(0)
  })

  test("does not mutate its input and is order independent", () => {
    const copy = [...entries]
    const forward = sortFiles(entries, { column: "name", direction: "desc" }).map((entry) => entry.id)
    const backward = sortFiles(entries.toReversed(), { column: "name", direction: "desc" }).map((entry) => entry.id)
    expect(forward).toEqual(backward)
    expect(entries).toEqual(copy)
  })
})

describe("filterFiles", () => {
  const entries = [
    file("1", "Android", { kind: "folder", system: true }),
    file("2", "DCIM", { kind: "folder" }),
    file("3", "Shopping-List.md"),
    file("4", "<script>.txt"),
  ]

  test("hides system entries unless asked", () => {
    expect(filterFiles(entries, {}).map((entry) => entry.id)).toEqual(["2", "3", "4"])
    expect(filterFiles(entries, { showSystem: true })).toHaveLength(4)
  })

  test("matches a trimmed, case-insensitive substring", () => {
    expect(filterFiles(entries, { query: "  list " }).map((entry) => entry.id)).toEqual(["3"])
    expect(filterFiles(entries, { query: "<script>" }).map((entry) => entry.id)).toEqual(["4"])
    expect(filterFiles(entries, { query: ".*" })).toHaveLength(0)
    expect(filterFiles(entries, { query: "x".repeat(100_000) })).toHaveLength(0)
  })
})

describe("placeholders and waveforms", () => {
  test("placeholder tone is stable and from the list", () => {
    expect(placeholderTone("IMG_0412.jpg")).toBe(placeholderTone("IMG_0412.jpg"))
    expect(placeholderTones).toContain(placeholderTone(""))
  })

  test("waveform peaks are bounded and deterministic", () => {
    const peaks = waveformPeaks("call.m4a")
    expect(peaks).toHaveLength(40)
    expect(peaks).toEqual(waveformPeaks("call.m4a"))
    expect(peaks.every((peak) => peak >= 20 && peak <= 90)).toBe(true)
    expect(waveformPeaks("x", 10_000)).toHaveLength(64)
    expect(waveformPeaks("x", -5)).toHaveLength(0)
    expect(waveformPeaks("x", Number.NaN)).toHaveLength(0)
  })

  test("clampPeaks caps count and range", () => {
    expect(clampPeaks([-10, 50, 500, Number.NaN])).toEqual([4, 50, 100, 4])
    expect(clampPeaks(Array.from({ length: 500 }, () => 50))).toHaveLength(64)
  })
})

describe("collapseSegments", () => {
  const segments = ["Root", "a", "b", "c", "d"].map((label) => ({ id: label, label }))

  test("keeps short paths whole", () => {
    expect(collapseSegments(segments.slice(0, 3), 4).map((segment) => segment.type)).toEqual([
      "segment",
      "segment",
      "segment",
    ])
  })

  test("collapses the middle of long paths", () => {
    const shown = collapseSegments(segments, 4)
    expect(shown.map((segment) => (segment.type === "gap" ? "…" : segment.label))).toEqual(["Root", "…", "b", "c", "d"])
  })

  test("never shows fewer than two segments", () => {
    const shown = collapseSegments(segments, Number.NaN)
    expect(shown.map((segment) => (segment.type === "gap" ? "…" : segment.label))).toEqual(["Root", "…", "d"])
    expect(collapseSegments([], 4)).toEqual([])
  })
})
