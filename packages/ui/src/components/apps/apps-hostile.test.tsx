import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AppAccessRow } from "./access-row"
import { ApkCompare, ApkDrop } from "./apk-file"
import { appHeaderLabels } from "./app-header"
import { AppListItem } from "./app-list"
import { appStateLabels } from "./app-state"
import { appTaskCardLabels } from "./app-task"
import { AppTile } from "./app-tile"
import { AppUpdateAction, AppUpdateCard, AppUpdateRow } from "./app-update"
import { LiveScreen } from "./live-screen"
import { storeBlocks, storeHref, type StoreBlock } from "./store-content"
import { StoreFacts } from "./store-facts"
import { StoreHeader } from "./store-header"
import { RequestedPermissions, SignerNote } from "./store-notes"
import { StoreResult } from "./store-search"
import { StoreVersionList } from "./store-versions"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const spoof = "‮sgnitset elpmaxE⁦\u0007"
const giant = "9".repeat(50_000)
const hidden = ["\u202E", "\u2066", "\u0007"]
const hiddenIn = (markup: string) => hidden.filter((mark) => markup.includes(mark))

const pages = (text: string) =>
  html(
    <>
      <StoreHeader name={text} maker={text} summary={text} install={{ kind: "update", version: text }} />
      <StoreFacts facts={{ ratings: text, rating: 4, size: text, licence: text, android: text }} />
      <StoreResult name={text} licence={text} size={text} onClick={noop} />
      <StoreVersionList versions={[{ id: "1", version: text, size: text, state: "available" }]} onInstall={noop} />
      <RequestedPermissions permissions={[{ id: "1", label: text, description: text }]} />
      <SignerNote maker={text} fingerprint={text} />
      <AppUpdateCard app="Attic" current={text} version={text} size={text} status={{ kind: "available" }} />
      <AppUpdateRow name={text} current={text} version={text} size={text} status={{ kind: "available" }} />
    </>,
  )

describe("what a file or a store says about itself", () => {
  test("a signer can not be written backwards to look like another one", () => {
    const markup = html(
      <ApkCompare
        app={spoof}
        fileName={spoof}
        verdict="signer"
        installed={{ version: "1", signer: "Example Works" }}
        file={{ version: spoof, size: spoof, signer: spoof, packageName: spoof, made: spoof }}
        newPermissions={[spoof]}
      />,
    )
    expect(hiddenIn(markup)).toEqual([])
  })

  test("a blank fact reads as unknown", () => {
    const markup = html(
      <ApkCompare
        app="Shiftly"
        fileName="a.apk"
        verdict="signer"
        installed={{ signer: "Example Works" }}
        file={{ signer: "‮ ⁦" }}
      />,
    )
    expect(markup).toMatch(/data-decisive="true"[^>]*>Unknown</)
  })

  test("facts and permissions of a file stay short", () => {
    const many = Array.from({ length: 5000 }, (_, index) => `Permission ${index}`)
    const markup = html(
      <ApkCompare
        app="Shiftly"
        fileName={giant}
        verdict="new"
        file={{ version: giant, signer: giant, packageName: giant }}
        newPermissions={many}
      />,
    )
    expect(markup.length).toBeLessThan(10_000)
    expect(markup).toContain("and 4970 more")
  })

  test("store pages and updates drop hidden characters and cut giants", () => {
    expect(hiddenIn(pages(spoof))).toEqual([])
    expect(pages(giant).length).toBeLessThan(40_000)
  })

  test("a long permission list says how much it leaves out", () => {
    const permissions = Array.from({ length: 130 }, (_, index) => ({ id: String(index), label: `Right ${index}` }))
    const markup = html(<RequestedPermissions permissions={permissions} />)
    expect(markup).not.toContain("Right 100<")
    expect(markup).toContain("30 more")
  })

  test("a mail address can not smuggle in more recipients or headers", () => {
    for (const bad of [
      "mailto:a%2Cb%40example.com@example.com",
      "mailto:a%0D%0ABcc%3Ab@example.com",
      "mailto:‮a@example.com",
    ]) {
      expect(storeHref(bad)).toBeUndefined()
    }
    expect(storeHref("mailto:help+apps@example.com")).toBe("mailto:help+apps@example.com")
  })

  test("many long blocks together stay within one size", () => {
    const blocks = Array.from({ length: 200 }, (): StoreBlock => ({ type: "paragraph", text: "word ".repeat(4000) }))
    const size = storeBlocks(blocks).reduce((sum, block) => sum + ("text" in block ? block.text.length : 0), 0)
    expect(size).toBeLessThanOrEqual(60_000)
  })
})

describe("states are said right", () => {
  test("a tile that updates does not call itself ready, nor offer the update", () => {
    const tile = html(<AppTile name="Attic" state="ready" line="Old" progress={0.3} update onClick={noop} />)
    expect(tile).toContain("Updating, 30%")
    expect(tile).not.toContain("Ready, 30%")
    expect(tile).not.toContain("Update ready")
    expect(html(<AppTile name="Attic" state="ready" line="Old" progress={null} onClick={noop} />)).toContain("Updating")
  })

  test("a tile says its state even when a line or a mark covers it", () => {
    const tile = html(<AppTile name="Attic" state="needs-you" line="Pay?" update onClick={noop} />)
    expect(tile).toContain('<span class="sr-only">Needs you</span>')
  })

  test("a row with a progress bar still says its state", () => {
    expect(html(<AppListItem name="Attic" state="installing" progress={0.2} onClick={noop} />)).toContain(
      '<span class="sr-only">Installing</span>',
    )
  })

  test("a search result that installs says so in words", () => {
    const row = html(<StoreResult name="Attic" status={{ kind: "installing", progress: 0.3 }} onClick={noop} />)
    expect(row).toContain("Installing")
    expect(row).toContain("30%")
  })

  test("a failed update keeps the app open-able and tries the update again", () => {
    const failed = html(
      <StoreHeader
        name="Attic"
        install={{ kind: "failed", reason: "No space", installed: true }}
        onUpdate={noop}
        openHref="#a"
      />,
    )
    expect(failed).toContain('href="#a"')
    expect(failed).not.toMatch(/<button[^>]*disabled=""/)
    const dead = html(<StoreHeader name="Attic" install={{ kind: "failed", reason: "No space" }} onUpdate={noop} />)
    expect(dead).toMatch(/<button[^>]*disabled=""/)
  })

  test("a store page says why the update waits", () => {
    const page = html(<StoreHeader name="Attic" install={{ kind: "waiting", reason: "When you close the app" }} />)
    expect(page).toContain("When you close the app")
    expect(page).not.toContain("after the task")
  })

  test("translated states have a place in the labels", () => {
    expect(appHeaderLabels.states).toBe(appStateLabels)
    expect(Object.keys(appTaskCardLabels.stepStates ?? {})).toContain("current")
  })
})

describe("controls", () => {
  test("a choice being saved keeps its buttons, so the keyboard stays where it was", () => {
    const row = html(<AppAccessRow label="Place" value="a" options={[{ value: "a", label: "A" }]} pending />)
    expect(row).toContain('aria-busy="true"')
    expect(row).not.toMatch(/<button[^>]*disabled=""/)
  })

  test("a locked live screen links its button to the reason", () => {
    const markup = html(<LiveScreen app="Attic" state="ready" onAction={noop} disabledReason="Only look" />)
    const id = /<button[^>]*aria-describedby="([^"]+)"/.exec(markup)?.[1]
    expect(id).toBeDefined()
    expect(markup).toContain(`id="${id}"`)
  })

  test("several updates have several cancel buttons with their own names", () => {
    const action = html(<AppUpdateAction app="Attic" status={{ kind: "waiting" }} onCancel={noop} />)
    expect(action).toContain('aria-label="Cancel: Attic"')
  })

  test("a broken upload progress never leaves the scale", () => {
    expect(html(<ApkDrop onFile={noop} upload={{ name: "a.apk", progress: 7 }} />)).not.toContain("700%")
    expect(html(<ApkDrop onFile={noop} upload={{ name: "a.apk", progress: Number.NaN }} />)).not.toContain("NaN")
  })

  test("a failed upload uses the given words", () => {
    const drop = <ApkDrop onFile={noop} upload={{ name: "a.apk", error: "Cut off" }} labels={{ failed: "Broken" }} />
    expect(html(drop)).toContain("Broken")
  })
})

test("actions that change under the owner's press can take the focus", () => {
  const group = /<div[^>]*data-slot="(?:store-header-actions|app-update-action)"[^>]*>/
  for (const markup of [
    html(<StoreHeader name="Notes" install={{ kind: "installing" }} />),
    html(<AppUpdateAction app="Notes" status={{ kind: "installing" }} />),
  ]) {
    const tag = group.exec(markup)?.[0]
    expect(tag).toContain('tabindex="-1"')
    expect(tag).toContain('aria-label="Notes"')
  }
})

test("icons of a long list load when they come into view", () => {
  expect(html(<AppListItem name="Notes" iconSrc="/icon" state="ready" />)).toContain('loading="lazy"')
})
