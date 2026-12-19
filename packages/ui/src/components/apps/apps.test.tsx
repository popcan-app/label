import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AgentAccessRow, AppAccessRow } from "./access-row"
import { AppBoard, AppCard } from "./app-card"
import { AppHeader, AppTabs, AppUpdateLink } from "./app-header"
import { AppHistory, groupHistory, type AppHistoryEntry } from "./app-history"
import { AppList, AppListItem, AppListLink, AppListSkeleton } from "./app-list"
import { appStates, groupApps, percentOf, type AppState } from "./app-state"
import { AppSkillCard, AppTaskCard } from "./app-task"
import { AddAppTile, AppTile } from "./app-tile"
import { AppUpdateAction, AppUpdateCard, AppUpdatePolicy, AppUpdateRow, type AppUpdateStatus } from "./app-update"
import { LinkRow } from "./link-row"
import { AgentPointer, LiveScreen, liveScreenAction } from "./live-screen"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const footer = <AppListLink label="Your phone" onClick={noop} />
const picture = <button type="button">x</button>
const update = <AppUpdateLink label="Update to 2" />
const hostile = "‮<img src=x onerror=alert(1)><script>alert(2)</script>"

describe("app state", () => {
  test("groups keep the order of the list and never lose an app", () => {
    const apps = appStates.toReversed().map((state) => ({ id: state, state }))
    const groups = groupApps(apps)
    expect(groups.map((group) => group.id)).toEqual(["needs-you", "in-use", "next", "installing", "ready", "off"])
    expect(groups[1]?.apps.map((app) => app.id)).toEqual(["you", "agent"])
    expect(groups.flatMap((group) => group.apps)).toHaveLength(apps.length)
    expect(groupApps([])).toEqual([])
  })

  test("progress is a share from 0 to 1", () => {
    expect([0, 0.456, 1, 7, -1].map(percentOf)).toEqual([0, 46, 100, 100, 0])
    expect([null, undefined, Number.NaN, Number.POSITIVE_INFINITY].map(percentOf)).toEqual([null, null, null, null])
  })
})

describe("app list", () => {
  test("a row says its state to a screen reader and marks the open app", () => {
    const row = html(<AppListItem name="Greenleaf" state="agent" line="Adding oat milk" selected href="#a" />)
    expect(row).toMatch(/^<a [^>]*aria-current="page"/)
    expect(row).toContain("Adding oat milk")
    expect(row).toContain('<span class="sr-only">Agent is working</span>')
  })

  test("what the app shows stays hidden while you are inside it", () => {
    const row = html(<AppListItem name="Attic" state="you" line="Secret chat line" onClick={noop} />)
    expect(row).not.toContain("Secret chat line")
    expect(row).toContain("You are using it")
    const card = html(<AppCard name="Attic" state="you" line="Secret chat line" href="#a" />)
    expect(card).not.toContain("Secret chat line")
    const tile = html(<AppTile name="Attic" state="you" line="Secret chat line" onClick={noop} />)
    expect(tile).not.toContain("Secret chat line")
  })

  test("progress takes the place of the line and of the update mark", () => {
    const row = html(
      <AppListItem name="Attic" state="installing" line="Old line" progress={0.42} update onClick={noop} />,
    )
    expect(row).toContain('role="progressbar"')
    expect(row).toContain("42%")
    expect(row).not.toContain("Old line")
    expect(row).not.toContain("Update ready")
  })

  test("the list is a named navigation with its own footer", () => {
    const list = html(
      <AppList label="Apps" header="find" footer={footer}>
        rows
      </AppList>,
    )
    expect(list).toMatch(/^<nav [^>]*aria-label="Apps"/)
    expect(list.indexOf("find")).toBeLessThan(list.indexOf("rows"))
    expect(list.indexOf("rows")).toBeLessThan(list.indexOf("Your phone"))
  })

  test("a skeleton keeps to a sane number of rows", () => {
    expect(html(<AppListSkeleton rows={100_000} />).match(/min-h-13/g)).toHaveLength(50)
    expect(html(<AppListSkeleton rows={-3} />)).not.toContain("min-h-13")
  })
})

describe("board and tiles", () => {
  test("a card is one link, and its live picture can not take focus", () => {
    const card = html(
      <AppBoard>
        <AppCard name="Parcelo" state="agent" line="Checking" screen={picture} href="#p" />
      </AppBoard>,
    )
    expect(card.match(/<a /g)).toHaveLength(1)
    expect(card).toMatch(/data-slot="app-card-screen"[^>]*aria-hidden="true"[^>]*inert/)
    expect(card).toContain("Watch")
  })

  test("a colour that is not a colour never reaches the style", () => {
    const bad = html(<AppCard name="Parcelo" state="ready" paint="red;background:url(//x)" href="#p" />)
    expect(bad).not.toContain("url(")
    expect(bad).toContain("--app-ground:#")
    expect(html(<AppTile name="Parcelo" state="ready" paint="url(//x)" onClick={noop} />)).not.toContain("url(")
  })

  test("a tile shows installing progress in words", () => {
    expect(html(<AppTile name="Weatherly" state="installing" progress={0.3} onClick={noop} />)).toContain(
      "Installing, 30%",
    )
    expect(html(<AddAppTile href="#i" />)).toContain("Install an app")
  })
})

describe("workspace header", () => {
  test("tabs are links or buttons and one is current", () => {
    const tabs = [
      { id: "now", label: "Now", href: "#now" },
      { id: "app", label: "App" },
    ]
    const markup = html(<AppTabs label="Attic" tabs={tabs} value="app" onValueChange={noop} />)
    expect(markup.match(/aria-current="page"/g)).toHaveLength(1)
    expect(markup).toContain('href="#now"')
    expect(markup).toMatch(/<button[^>]*aria-current="page"/)
  })

  test("the page has one heading and the way back has a name", () => {
    const markup = html(<AppHeader title="Attic" app={{}} state="ready" back={{ href: "#all" }} update={update} />)
    expect(markup.match(/<h1/g)).toHaveLength(1)
    expect(markup).toContain('aria-label="All apps"')
    expect(markup).toContain("Ready")
  })
})

const screenOf = (state: AppState, waiting = false) =>
  html(<LiveScreen app="Attic" state={state} agentWaiting={waiting} onAction={noop} />)

describe("live screen", () => {
  test("every state leads to one action", () => {
    const actions = appStates.map((state) => liveScreenAction(state, false))
    expect(actions).toEqual(["take", "close", "take", "take", null, "take", "turn-on"])
    expect(liveScreenAction("you", true)).toBe("give-back")
  })

  test("says who holds the app", () => {
    expect(screenOf("agent")).toContain("Take over")
    expect(screenOf("needs-you")).toContain("Open it myself")
    expect(screenOf("you", true)).toContain("the agent waits")
    expect(screenOf("you", true)).toContain("Give it back")
    expect(screenOf("installing")).not.toContain("<button")
  })

  test("a reason turns the action off, no handler removes it", () => {
    expect(html(<LiveScreen app="Attic" state="ready" onAction={noop} disabledReason="Only look" />)).toMatch(
      /<button[^>]*disabled=""/,
    )
    expect(html(<LiveScreen app="Attic" state="ready" />)).not.toContain("<button")
  })

  test("the agent pointer stays on the screen", () => {
    expect(html(<AgentPointer x={9} y={-4} />)).toContain("left:100%;top:0%")
    expect(html(<AgentPointer x={Number.NaN} y={0.5} />)).toContain("left:50%;top:50%")
  })
})

describe("task and skills", () => {
  test("steps carry their state in words", () => {
    const card = html(
      <AppTaskCard title="Groceries" steps={[{ id: "1", label: "Open", status: "current" }]} onStop={noop} />,
    )
    expect(card).toContain('aria-current="step"')
    expect(card).toContain("Stop the task")
  })

  test("a running skill holds the others back", () => {
    const skills = [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ]
    const card = html(<AppSkillCard app="Attic" skills={skills} running="a" onRun={noop} />)
    expect(card.match(/data-slot="app-skill"[^>]*disabled=""/g)).toHaveLength(2)
    expect(html(<AppSkillCard app="Attic" skills={[]} onRun={noop} onTeach={noop} />)).toContain("Teach it something")
  })
})

describe("access rows", () => {
  test("an inherited choice says so, an own one can be undone", () => {
    const inherited = html(<AgentAccessRow label="Pay" value="never" inherited onValueChange={noop} />)
    expect(inherited).toContain("Same as your other apps")
    expect(inherited).not.toContain("Undo")
    const own = html(<AgentAccessRow label="Pay" value="ask" onReset={noop} onValueChange={noop} />)
    expect(own).toContain('aria-label="Undo: Pay"')
  })

  test("a disabled row says why and offers nothing", () => {
    const row = html(
      <AgentAccessRow
        label="Pay"
        value="never"
        disabledReason="No payments here"
        onReset={noop}
        onValueChange={noop}
      />,
    )
    expect(row).toContain("No payments here")
    expect(row).not.toContain("Undo")
    expect(row.match(/<button[^>]*disabled=""/g)?.length).toBe(3)
  })

  test("the chosen option explains itself and an error is announced", () => {
    const row = html(
      <AppAccessRow
        label="Contacts"
        value="empty"
        options={[{ value: "empty", label: "Nothing", description: "An empty address book" }]}
        onValueChange={noop}
        error="Not saved"
      />,
    )
    expect(row).toContain("An empty address book")
    expect(row).toMatch(/aria-live="polite"[^>]*>Not saved/)
  })
})

const entry = (id: string, day: string): AppHistoryEntry => ({ id, day, actor: "agent", title: id })

describe("history", () => {
  test("neighbours of one day share a heading, the order stays", () => {
    const days = groupHistory([entry("1", "Today"), entry("2", "Today"), entry("3", "Yesterday"), entry("4", "Today")])
    expect(days.map((day) => [day.day, day.entries.length])).toEqual([
      ["Today", 2],
      ["Yesterday", 1],
      ["Today", 1],
    ])
  })

  test("names who did it and pages on request", () => {
    const markup = html(<AppHistory entries={[entry("1", "Today")]} more={{ hasMore: true, onLoadMore: noop }} />)
    expect(markup).toContain("Agent: ")
    expect(markup).toContain("Load more")
  })
})

const show = (status: AppUpdateStatus) =>
  html(<AppUpdateAction app="Attic" status={status} onUpdate={noop} onCancel={noop} />)

describe("updates", () => {
  test("each status has its own words", () => {
    expect(show({ kind: "available" })).toContain('aria-label="Update Attic"')
    expect(show({ kind: "waiting" })).toContain("After the task")
    expect(show({ kind: "waiting", reason: "You are in it" })).toContain("You are in it")
    expect(show({ kind: "downloading", progress: 0.5 })).toContain("50%")
    expect(show({ kind: "installing" })).not.toContain('aria-label="Cancel"')
    expect(show({ kind: "failed", reason: "No space" })).toContain('role="alert"')
    expect(show({ kind: "done" })).toContain("Updated")
  })

  test("card and row draw only the facts they have", () => {
    const card = html(<AppUpdateCard app="Attic" version="2" status={{ kind: "available" }} />)
    expect(card).toContain("Version 2 is out")
    expect(card).not.toContain("You have")
    const row = html(<AppUpdateRow name="Attic" current="1" version="2" status={{ kind: "available" }} />)
    expect(row).toContain("1 to 2")
    expect(row).toMatch(/<button[^>]*disabled=""/)
  })

  test("the policy explains the picked mode", () => {
    expect(html(<AppUpdatePolicy value="auto" onValueChange={noop} />)).toContain(
      "In service time, when nobody uses the app",
    )
  })
})

test("hostile names are plain text everywhere", () => {
  const all = html(
    <>
      <AppListItem name={hostile} state="ready" line={hostile} onClick={noop} />
      <AppCard name={hostile} state="agent" line={hostile} href="#x" />
      <AppTile name={hostile} state="agent" line={hostile} onClick={noop} />
      <AppHeader title={hostile} />
      <AppHistory entries={[{ id: "1", day: hostile, actor: "app", title: hostile, detail: hostile }]} />
      <AppUpdateRow name={hostile} version={hostile} notes={hostile} status={{ kind: "failed", reason: hostile }} />
      <LinkRow label={hostile} description={hostile} onClick={noop} />
      <LiveScreen app={hostile} state="agent" status={hostile} />
    </>,
  )
  expect(all).not.toContain("<img src=x")
  expect(all).not.toContain("<script")
})
