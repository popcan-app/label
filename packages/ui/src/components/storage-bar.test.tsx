import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { StorageBar, storageLayout } from "./storage-bar"

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0)
const plain = (bytes: number) => `${bytes} B`

describe("storageLayout", () => {
  test("splits used space and leaves the rest free", () => {
    const l = storageLayout([20, 30], 100)
    expect(l.widths).toEqual([20, 30])
    expect(l.free).toBe(50)
    expect(l.freeBytes).toBe(50)
    expect(l.over).toBe(false)
  })

  test("zero segments leave the whole bar free", () => {
    expect(storageLayout([], 100)).toEqual({ widths: [], free: 100, freeBytes: 100, over: false })
  })

  test("nothing known draws nothing", () => {
    expect(storageLayout([0, Number.NaN, -5], 0)).toEqual({ widths: [0, 0, 0], free: 0, freeBytes: 0, over: false })
  })

  test("tiny segments stay visible at the floor, taken from the large ones", () => {
    const l = storageLayout([0.001, 50, 0.002], 100, 1)
    expect(l.widths[0]).toBe(1)
    expect(l.widths[2]).toBe(1)
    expect(sum(l.widths)).toBeCloseTo(50.003, 6)
    expect(l.freeBytes).toBeCloseTo(49.997, 6)
  })

  test("segments over the total are scaled to fill the bar with nothing free", () => {
    const l = storageLayout([60, 60], 100)
    expect(l.widths).toEqual([50, 50])
    expect(l.free).toBe(0)
    expect(l.freeBytes).toBe(0)
    expect(l.over).toBe(true)
  })

  test("a floor too large for many segments shrinks to fit", () => {
    const l = storageLayout(
      Array.from({ length: 200 }, () => 1),
      1e9,
      1,
    )
    expect(sum(l.widths)).toBeCloseTo(100, 6)
    expect(l.widths.every((w) => w === 0.5)).toBe(true)
  })

  test("property: widths never go negative or past 100", () => {
    let seed = 7
    const next = () => {
      seed = (seed * 9301 + 49_297) % 233_280
      return seed / 233_280
    }
    for (let run = 0; run < 500; run++) {
      const values = Array.from({ length: Math.floor(next() * 8) }, () =>
        next() < 0.2 ? 0 : next() * 10 ** (next() * 12),
      )
      const total = next() < 0.1 ? 0 : next() * 10 ** (next() * 12)
      const l = storageLayout(values, total, next() * 5)
      expect(l.widths.every((w) => w >= 0 && Number.isFinite(w))).toBe(true)
      expect(sum(l.widths) + l.free).toBeLessThanOrEqual(100 + 1e-6)
      expect(l.free).toBeGreaterThanOrEqual(0)
      values.forEach((v, i) => expect((l.widths[i] ?? 0) > 0).toBe(v > 0 && (total > 0 || sum(values) > 0)))
    }
  })
})

describe("StorageBar", () => {
  test("names the bar and carries every number in text", () => {
    const html = renderToStaticMarkup(
      <StorageBar
        label="Disk"
        total={100}
        format={plain}
        segments={[
          { id: "a", label: "Phone", bytes: 20, detail: "Apps" },
          { id: "b", label: "Images", bytes: 30, tone: "muted" },
        ]}
      />,
    )
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="Disk: Phone 20 B, Images 30 B, Free 50 B"')
    expect(html).toContain(">20 B<")
    expect(html).toContain(">30 B<")
    expect(html).toContain(">50 B<")
    expect(html).toContain("bg-chart-1")
    expect(html).toContain("bg-muted-foreground")
    expect(html).toContain('data-slot="storage-bar-free"')
  })

  test("a full bar adds no gaps to the widths, so the last tiny segment is not clipped", () => {
    const html = renderToStaticMarkup(
      <StorageBar
        label="Disk"
        total={100}
        format={plain}
        segments={[
          { id: "a", label: "A", bytes: 60 },
          { id: "b", label: "B", bytes: 39.9 },
          { id: "c", label: "C", bytes: 0.1 },
        ]}
      />,
    )
    const track = html.match(/data-slot="storage-bar-track"[^>]*class="([^"]*)"/)?.[1] ?? ""
    expect(track).not.toMatch(/(^|\s)gap-/)
    const segments = [
      ...html.matchAll(/<span data-slot="storage-bar-segment" class="([^"]*)" style="width:([\d.]+)%"/g),
    ]
    expect(segments).toHaveLength(3)
    expect(sum(segments.map((m) => Number(m[2])))).toBeCloseTo(100)
    expect(segments[0]?.[1]).not.toContain("border-s")
    expect(segments[1]?.[1]).toContain("border-s")
    expect(segments[2]?.[1]).toContain("border-s")
  })

  test("over the total shows no free row", () => {
    const html = renderToStaticMarkup(
      <StorageBar label="Disk" total={10} format={plain} segments={[{ id: "a", label: "A", bytes: 20 }]} />,
    )
    expect(html).not.toContain('data-slot="storage-bar-free"')
  })

  test("nothing known shows the empty text", () => {
    const html = renderToStaticMarkup(<StorageBar label="Disk" total={0} segments={[]} emptyText="Nothing here" />)
    expect(html).toContain('aria-label="Disk: Nothing here"')
    expect(html).toContain('data-slot="storage-bar-empty"')
  })

  test("loading is busy and shows no numbers", () => {
    const html = renderToStaticMarkup(
      <StorageBar label="Disk" total={100} loading format={plain} segments={[{ id: "a", label: "A", bytes: 20 }]} />,
    )
    expect(html).toContain('aria-busy="true"')
    expect(html).not.toContain("20 B")
  })

  test("hostile labels render as text", () => {
    const hostile = "<img src=x onerror=alert(1)>‮evil"
    const html = renderToStaticMarkup(
      <StorageBar label="Disk" total={100} segments={[{ id: "a", label: hostile, bytes: 1 }]} />,
    )
    expect(html).not.toContain("<img")
    expect(html).toContain('dir="auto"')
  })
})
