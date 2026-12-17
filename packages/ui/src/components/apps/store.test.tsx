import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { checkFiles } from "../data-display/files"
import { ApkCompare, ApkDrop, type ApkVerdict } from "./apk-file"
import { releaseItems, splitContent, storeBlocks, storeHref, type StoreBlock } from "./store-content"
import { formatRating, StoreFacts, storeFacts, storeFactsLabels } from "./store-facts"
import { StoreHeader, type StoreInstallState } from "./store-header"
import { RequestedPermissions, SignerNote, StoreLinks, StoreNotes } from "./store-notes"
import { RatingSummary, ratingShares, ReviewList, StarRating } from "./store-ratings"
import { StoreResult, StoreSearch, type StoreSearchProps } from "./store-search"
import { ScreenshotStrip } from "./store-shots"
import { shotRatio, swipeStep, viewerStep, wrapIndex } from "./store-shots-model"
import { ReleaseNotes, StoreText } from "./store-text"
import { StoreVersionList } from "./store-versions"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "‮<img src=x onerror=alert(1)><script>alert(2)</script>"
const textOf = (blocks: readonly StoreBlock[]) =>
  blocks
    .flatMap((block) => (block.type === "list" ? block.items : [block.text]))
    .join("")
    .replaceAll(/\s/g, "")

describe("store text", () => {
  test("plain text becomes paragraphs and lists", () => {
    expect(storeBlocks("One\ntwo\n\n- a\n* b\n1. c\nEnd")).toEqual([
      { type: "paragraph", text: "One\ntwo" },
      { type: "list", items: ["a", "b", "c"], ordered: undefined },
      { type: "paragraph", text: "End" },
    ])
    expect(storeBlocks("  \n\n ")).toEqual([])
  })

  test("parsed blocks lose their empty parts and stay within bounds", () => {
    expect(
      storeBlocks([
        { type: "heading", text: " " },
        { type: "list", items: ["", "a"] },
        { type: "list", items: [] },
      ]),
    ).toEqual([{ type: "list", items: ["a"], ordered: undefined }])
    const huge = Array.from({ length: 5000 }, (): StoreBlock => ({ type: "paragraph", text: "x" }))
    expect(storeBlocks(huge)).toHaveLength(200)
  })

  test("a cut never loses or repeats a word", () => {
    let seed = 7
    const random = (max: number) => {
      seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648
      return seed % max
    }
    const word = () => ["rain. ", "wind ", "sun\n", "😀 ", "longlonglongword ", "a! "][random(6)] ?? ""
    const words = (count: number) => Array.from({ length: count }, word).join("").trim() || "x"
    for (let round = 0; round < 300; round++) {
      const blocks = storeBlocks(
        Array.from({ length: 1 + random(5) }, (): StoreBlock => {
          const kind = random(3)
          if (kind === 0) return { type: "list", items: Array.from({ length: 1 + random(8) }, () => words(4)) }
          return { type: kind === 1 ? "heading" : "paragraph", text: words(1 + random(60)) }
        }),
      )
      const { lead, rest } = splitContent(blocks, random(400))
      expect(lead.length).toBeGreaterThan(0)
      expect(textOf([...lead, ...rest])).toBe(textOf(blocks))
    }
  })

  test("a heading alone is never all there is to read", () => {
    const { lead } = splitContent(
      storeBlocks([
        { type: "heading", text: "About" },
        { type: "paragraph", text: "A b. ".repeat(99) },
      ]),
      80,
    )
    expect(lead.map((block) => block.type)).toEqual(["heading", "paragraph"])
  })

  test("a short text has no button, a long one has", () => {
    expect(html(<StoreText content="Short." />)).not.toContain("<button")
    const long = html(<StoreText content={"A sentence here. ".repeat(80)} />)
    expect(long).toContain('aria-expanded="false"')
    expect(html(<StoreText content="" />)).toBe("")
  })

  test("release notes drop the bullets of the store", () => {
    expect(releaseItems("- One\n\n• Two\n3) Three")).toEqual(["One", "Two", "Three"])
    expect(releaseItems(["a", "b", "c"], 2)).toEqual(["a", "b"])
    expect(html(<ReleaseNotes content="" />)).toBe("")
  })
})

describe("store links", () => {
  test("only web and plain mail addresses survive", () => {
    expect(storeHref("https://example.com/a")).toBe("https://example.com/a")
    expect(storeHref("mailto:hello@example.com")).toBe("mailto:hello@example.com")
    for (const bad of [
      "javascript:alert(1)",
      " JaVaScRiPt:alert(1)",
      "data:text/html,x",
      "file:///etc/passwd",
      "intent://x",
      "mailto:a@example.com?bcc=b@example.com",
      "mailto:a@example.com,b@example.com",
      "//example.com",
      "",
      undefined,
    ]) {
      expect(storeHref(bad)).toBeUndefined()
    }
  })

  test("a bad link is not drawn and a web link leaks nothing", () => {
    expect(html(<StoreLinks links={[{ kind: "website", href: "javascript:alert(1)" }]} />)).toBe("")
    const link = html(<StoreLinks links={[{ kind: "website", href: "https://example.com/" }]} />)
    expect(link).toContain("noopener")
  })
})

describe("facts", () => {
  test("missing facts are skipped, false ones are said", () => {
    expect(storeFacts({}, storeFactsLabels)).toEqual([])
    const ids = storeFacts({ size: " ", licence: "MIT", ads: false, purchases: false }, storeFactsLabels)
    expect(ids.map((fact) => [fact.id, fact.value, fact.label])).toEqual([
      ["ads", "No ads", "Nothing to buy"],
      ["licence", "MIT", "Licence"],
    ])
    expect(storeFacts({ purchases: true }, storeFactsLabels)[0]?.value).toBe("Has things to buy")
    expect(html(<StoreFacts facts={{}} />)).toBe("")
  })

  test("a rating stays from 0 to 5 and zero means none", () => {
    expect([4.64, 9, 0, -1, Number.NaN, undefined].map(formatRating)).toEqual(["4.6", "5.0", null, null, null, null])
  })
})

const show = (install: StoreInstallState) =>
  html(<StoreHeader name="Attic" install={install} onInstall={noop} onUpdate={noop} onCancel={noop} openHref="#a" />)

describe("header", () => {
  test("each install state offers the right thing", () => {
    expect(show({ kind: "not-installed" })).toContain("Install")
    expect(show({ kind: "not-installed" })).not.toContain("Open")
    expect(show({ kind: "installed" })).toContain("Open")
    expect(show({ kind: "update", version: "2" })).toContain("Update to 2")
    expect(show({ kind: "waiting" })).toContain("Updates after the task")
    expect(show({ kind: "installing", progress: 0.5 })).toContain("Installing 50%")
    expect(show({ kind: "installing" })).toContain("Cancel")
    expect(show({ kind: "updating", progress: 0.1 })).toContain("Open")
    expect(show({ kind: "failed", reason: "No answer" })).toContain('role="alert"')
    expect(show({ kind: "unavailable", reason: "Needs Android 17" })).toMatch(/<button[^>]*disabled=""/)
  })
})

describe("screenshots", () => {
  test("steps wrap around and follow the reading direction", () => {
    expect([wrapIndex(-1, 3), wrapIndex(3, 3), wrapIndex(5, 0)]).toEqual([2, 0, 0])
    expect(viewerStep("ArrowRight", 2, 3, false)).toBe(0)
    expect(viewerStep("ArrowRight", 0, 3, true)).toBe(2)
    expect(viewerStep("ArrowLeft", 0, 3, false)).toBe(2)
    expect(viewerStep("Home", 2, 3, false)).toBe(0)
    expect(viewerStep("End", 0, 3, false)).toBe(2)
    expect(viewerStep("Tab", 0, 3, false)).toBeNull()
  })

  test("a swipe needs distance and must be sideways", () => {
    expect(swipeStep(-80, 5, false)).toBe(1)
    expect(swipeStep(80, 5, false)).toBe(-1)
    expect(swipeStep(80, 5, true)).toBe(1)
    expect(swipeStep(-20, 0, false)).toBe(0)
    expect(swipeStep(-80, 70, false)).toBe(0)
    expect(swipeStep(Number.NaN, 0, false)).toBe(0)
  })

  test("the frame keeps a sane shape", () => {
    expect(shotRatio({ id: "1", src: "", width: 100, height: 200 })).toBe(0.5)
    expect(shotRatio({ id: "1", src: "", width: 9000, height: 1 })).toBe(3)
    expect(shotRatio({ id: "1", src: "", width: 0, height: 1 })).toBeUndefined()
  })

  test("pictures are buttons with a name, and no more than the limit", () => {
    const shots = Array.from({ length: 50 }, (_, index) => ({ id: String(index), src: `/${index}.png`, alt: "Map" }))
    const strip = html(<ScreenshotStrip shots={shots} maxShots={4} />)
    expect(strip.match(/data-slot="screenshot"/g)).toHaveLength(4)
    expect(strip).toContain("Screenshot 1 of 4: Map")
    expect(strip).toContain('referrerPolicy="no-referrer"')
    expect(html(<ScreenshotStrip shots={[]} />)).toBe("")
  })
})

describe("ratings", () => {
  test("shares come from counts or percents", () => {
    expect(ratingShares([50, 25, 25, 0, 0])).toEqual([50, 25, 25, 0, 0])
    expect(ratingShares([1])).toEqual([100, 0, 0, 0, 0])
    expect(ratingShares([-5, Number.NaN])).toEqual([0, 0, 0, 0, 0])
  })

  test("stars and bars have words", () => {
    expect(html(<StarRating value={4.6} />)).toContain('aria-label="4.6 of 5"')
    expect(html(<StarRating value={99} />)).toContain('aria-label="5 of 5"')
    expect(html(<RatingSummary rating={4.6} bars={[1, 1, 0, 0, 0]} />)).toContain("5 stars: 50%")
    expect(html(<RatingSummary rating={0} />)).toBe("")
  })
})

const search = (sources: StoreSearchProps["sources"]) =>
  html(<StoreSearch source="repo" onSourceChange={noop} sources={sources} query="" onQueryChange={noop} />)

describe("search and versions", () => {
  test("choosing a file leaves no search field", () => {
    const file = <StoreSearch source="file" onSourceChange={noop} query="" onQueryChange={noop} />
    const store = <StoreSearch source="f-droid" onSourceChange={noop} query="" onQueryChange={noop} />
    expect(html(file)).not.toContain('type="search"')
    expect(html(store)).toContain('type="search"')
  })

  test("added sources stand next to the stores under their own names", () => {
    const few = search(["f-droid", { id: "repo", name: "Example repository" }])
    expect(few).toContain('data-slot="segmented-control"')
    expect(few).toContain("Example repository")
    expect(few).toContain('type="search"')
    const several = search(["google-play", "f-droid", { id: "repo", name: hostile }, "file"])
    expect(several).toContain('data-slot="chip-group"')
    expect(several).toMatch(/<button(?=[^>]*data-value="repo")(?=[^>]*aria-pressed="true")/)
    expect(several).not.toContain("\u202E")
    expect(several).not.toContain("<img")
  })

  test("a version that can not be installed says why", () => {
    const list = html(
      <StoreVersionList
        versions={[
          { id: "1", version: "2", state: "available", reason: "Needs Android 17" },
          { id: "2", version: "1", state: "installed" },
        ]}
        onInstall={noop}
      />,
    )
    expect(list).toMatch(/<button[^>]*disabled=""/)
    expect(list).toContain("Needs Android 17")
    expect(list).toContain("On your phone")
  })
})

describe("file of an app", () => {
  const verdicts: ApkVerdict[] = ["replace", "older", "signer", "package", "unfit", "new", "unreadable"]

  test("only a fitting or a new app can be installed", () => {
    const allowed = verdicts.filter((verdict) =>
      html(
        <ApkCompare
          app="Shiftly"
          fileName="a.apk"
          verdict={verdict}
          installed={{ version: "1", signer: "A" }}
          file={{ version: "2", signer: "B" }}
          onConfirm={noop}
          onCancel={noop}
        />,
      ).match(/Replace with|Install Shiftly/),
    )
    expect(allowed).toEqual(["replace", "new"])
  })

  test("the deciding fact is marked and a missing one says so", () => {
    const markup = html(
      <ApkCompare
        app="Shiftly"
        fileName="a.apk"
        verdict="signer"
        installed={{ version: "1", signer: "Example Works" }}
        file={{ signer: "Somebody" }}
      />,
    )
    expect(markup).toMatch(/data-decisive="true"[^>]*>Somebody/)
    expect(markup).toContain("Unknown")
    expect(markup).toContain('role="alert"')
  })

  test("the drop area takes single files and every kind of bundle", () => {
    const accept = /accept="([^"]*)"/.exec(html(<ApkDrop onFile={noop} />))?.[1]
    for (const name of ["a.apk", "a.APKS", "a.xapk", "a.apkm", "a.zip"])
      expect(checkFiles([{ name, size: 1, type: "" }], { accept }).accepted).toHaveLength(1)
    expect(checkFiles([{ name: "a.pdf", size: 1, type: "" }], { accept }).rejected[0]?.reason).toBe("type")
  })

  test("the drop area says why it is closed", () => {
    expect(html(<ApkDrop onFile={noop} disabledReason="Start the phone first" />)).toContain("Start the phone first")
    expect(html(<ApkDrop onFile={noop} upload={{ name: "a.apk", progress: 0.4 }} />)).toContain("40%")
  })
})

test("hostile store text is plain text everywhere", () => {
  const all = html(
    <>
      <StoreText content={hostile} />
      <StoreText content={[{ type: "list", items: [hostile] }]} />
      <ReleaseNotes content={hostile} />
      <StoreHeader name={hostile} maker={hostile} summary={hostile} install={{ kind: "failed", reason: hostile }} />
      <StoreFacts facts={{ size: hostile, licence: hostile }} />
      <StoreNotes notes={[{ id: "1", title: hostile, description: hostile }]} />
      <RequestedPermissions permissions={[{ id: "1", label: hostile }]} />
      <SignerNote maker={hostile} fingerprint={hostile} />
      <ReviewList reviews={[{ id: "1", author: hostile, text: hostile, reply: { author: hostile, text: hostile } }]} />
      <StoreResult name={hostile} summary={hostile} onClick={noop} />
      <ApkCompare
        app={hostile}
        fileName={hostile}
        verdict="new"
        file={{ signer: hostile }}
        newPermissions={[hostile]}
      />
    </>,
  )
  expect(all).not.toContain("<img src=x")
  expect(all).not.toContain("<script")
  expect(html(<SignerNote maker={hostile} />)).not.toContain("‮")
  expect(html(<StoreText content={hostile} />)).not.toContain("‮")
})
