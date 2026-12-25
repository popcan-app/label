import { click, focused, mount, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, test } from "bun:test"
import { useState } from "react"
import { firstSetupItems, SetupList, type SetupItem } from "./setup-list"
import { InstalledAppRow, StoreRow, type StoreRowStatus } from "./store-row"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const noop = () => {}
const button = (name: string) =>
  [...document.querySelectorAll("button")].find(
    (element) => element.getAttribute("aria-label") === name || element.textContent === name,
  )

describe("StoreRow", () => {
  test("goes from Install through progress to Open without losing the focus", async () => {
    let opened = 0
    function Row() {
      const [status, setStatus] = useState<StoreRowStatus>({ kind: "available" })
      return (
        <StoreRow
          name="Weatherly"
          maker="Fjord Labs"
          status={status}
          onInstall={() => setStatus({ kind: "downloading", progress: 0.3 })}
          onCancel={() => setStatus({ kind: "installed" })}
          onOpenApp={() => opened++}
        />
      )
    }
    mounted = await mount(<Row />)
    await click(button("Install Weatherly")!)
    expect(document.querySelector('[role="progressbar"]')).not.toBeNull()
    expect(focused()?.getAttribute("data-slot")).toBe("app-update-action")
    await click(button("Cancel: Weatherly")!)
    expect(focused()?.getAttribute("data-slot")).toBe("app-update-action")
    await click(button("Open Weatherly")!)
    expect(opened).toBe(1)
    expect(document.body.textContent).toContain("Fjord Labs · Installed")
  })

  test("an app that cannot be installed says why, linked to its button", async () => {
    mounted = await mount(
      <StoreRow name="Arcade" status={{ kind: "blocked", reason: "Needs a newer Android" }} onInstall={noop} />,
    )
    const install = button("Install Arcade")
    expect(install?.disabled).toBe(true)
    const reason = document.getElementById(install?.getAttribute("aria-describedby") ?? "")
    expect(reason?.textContent).toBe("Needs a newer Android")
  })

  test("Update calls the update, not the install", async () => {
    const calls: string[] = []
    mounted = await mount(
      <StoreRow
        name="Attic"
        status={{ kind: "update" }}
        onInstall={() => calls.push("install")}
        onUpdate={() => calls.push("update")}
      />,
    )
    await click(button("Update Attic")!)
    expect(calls).toEqual(["update"])
  })

  test("Try again repeats what failed", async () => {
    const calls: string[] = []
    const row = (update: boolean) => (
      <StoreRow
        name="Attic"
        status={{ kind: "failed", reason: "No connection", update }}
        onInstall={() => calls.push("install")}
        onUpdate={() => calls.push("update")}
      />
    )
    mounted = await mount(row(true))
    await click(button("Try again: Attic")!)
    await mounted.rerender(row(false))
    await click(button("Try again: Attic")!)
    expect(calls).toEqual(["update", "install"])
  })

  test("hostile text stays text without direction marks", async () => {
    mounted = await mount(
      <StoreRow name={"\u202e<img src=x>"} line={"\u202e<script>"} status={{ kind: "available" }} />,
    )
    expect(document.querySelector("img, script")).toBeNull()
    expect(document.body.textContent).not.toContain("\u202e")
  })
})

describe("InstalledAppRow", () => {
  test("shows both versions while an update waits and one when it is up to date", async () => {
    mounted = await mount(
      <InstalledAppRow name="Attic" version="3.0" nextVersion="3.1" status={{ kind: "available" }} onUpdate={noop} />,
    )
    expect(document.body.textContent).toContain("Version 3.0 to 3.1")
    await mounted.rerender(<InstalledAppRow name="Attic" version="3.1" nextVersion="3.1" />)
    expect(document.body.textContent).toContain("Version 3.1")
    expect(document.body.textContent).toContain("Up to date")
  })

  test("an update that has to wait says why", async () => {
    mounted = await mount(
      <InstalledAppRow
        name="Attic"
        version="3.0"
        status={{ kind: "available" }}
        disabledReason="In use"
        onUpdate={noop}
      />,
    )
    const update = button("Update Attic")
    expect(update?.disabled).toBe(true)
    expect(document.getElementById(update?.getAttribute("aria-describedby") ?? "")?.textContent).toBe("In use")
  })
})

const items: SetupItem[] = ["a", "b", "c", "d", "e", "f"].map((id) => ({ id, label: `Row ${id}`, href: `#${id}` }))

const links = () => [...document.querySelectorAll("a")]

describe("SetupList", () => {
  test("shows the first rows, then the rest with the focus on the first new one", async () => {
    mounted = await mount(<SetupList title="Setup" items={items} visible={3} />)
    expect(links()).toHaveLength(3)
    const more = button("3 more")!
    expect(more.getAttribute("aria-expanded")).toBe("false")
    await click(more)
    expect(links()).toHaveLength(6)
    expect(focused()).toBe(links()[3]!)
    await click(button("Show less")!)
    expect(links()).toHaveLength(3)
    expect(focused()?.textContent).toBe("3 more")
  })

  test("a row with a warning is never behind the button, and one row alone is not hidden", () => {
    const warned = items.map((item) => (item.id === "f" ? Object.assign({}, item, { warning: "Look" }) : item))
    expect(firstSetupItems(warned, 2).map((item) => item.id)).toEqual(["a", "b", "f"])
    expect(firstSetupItems(items, 5)).toHaveLength(6)
  })
})
