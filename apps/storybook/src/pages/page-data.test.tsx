import { describe, expect, test } from "bun:test"
import { createElement, type ComponentType, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { dayOf } from "@popcan/ui"
import { now, sampleEvents, today, zone } from "./calendar-data"
import { sectionOf, type SectionId } from "./sections"

interface StoryLike {
  args?: Record<string, unknown>
  render?: (args: Record<string, unknown>, context: unknown) => ReactNode
}

interface StoryModule {
  default: { component: ComponentType<Record<string, unknown>>; args?: Record<string, unknown> }
  [story: string]: unknown
}

async function pageText(id: SectionId, story = "Default"): Promise<string> {
  const mod = (await import(`./${id}.stories.tsx`)) as StoryModule
  const entry = mod[story] as StoryLike | undefined
  const args = { ...mod.default.args, ...entry?.args }
  const node = entry?.render ? entry.render(args, { args }) : createElement(mod.default.component, args)
  const markup = renderToStaticMarkup(node)
  return markup.slice(markup.indexOf('data-slot="toolbar"'))
}

function numbers(text: string, pattern: RegExp): number[] {
  return [...text.matchAll(pattern)].map((m) => Number(m[1]))
}

function countOf(id: SectionId): number {
  const count = sectionOf(id).count
  if (count === undefined) throw new Error(`section ${id} has no count`)
  return count
}

describe("sidebar counts agree with the pages", () => {
  test("achievements", async () => {
    const text = await pageText("achievements")
    const total = Number(sectionOf("achievements").countText?.split("/")[1])
    expect(sectionOf("achievements").countText).toBe(`${countOf("achievements")}/${total}`)
    expect(text).toContain(`${countOf("achievements")} of ${total} earned`)
  })

  test("backups", async () => {
    const perDevice = numbers(await pageText("backups"), /(\d+) backups/g)
    expect(perDevice.length).toBeGreaterThan(0)
    expect(perDevice.reduce((a, b) => a + b, 0)).toBe(countOf("backups"))
  })

  test("mail unread, in all inboxes and per account", async () => {
    const [all, ...accounts] = numbers(await pageText("mail"), /<span class="sr-only">(\d+) unread<\/span>/g)
    expect(all).toBe(countOf("mail"))
    expect(accounts.reduce((a, b) => a + b, 0)).toBe(countOf("mail"))
  })

  test("calendar counts the events left today", async () => {
    const todays = sampleEvents.filter((e) => dayOf(e.start, zone) === today)
    const left = todays.filter((e) => e.end > now).length
    expect(countOf("calendar")).toBe(left)
    expect(sectionOf("calendar").countLabel).toBe(`${left} left today`)
    expect(await pageText("calendar")).toContain(`${todays.length - left} earlier today`)
  })

  test("contacts missed calls", async () => {
    expect(numbers(await pageText("contacts", "Calls"), /(\d+) missed/g)).toContain(countOf("contacts"))
  })

  test.each([
    ["inbox", /(\d+) need you/g],
    ["wallet", /(\d+) need action/g],
    ["apps", /(\d+) updates/g],
    ["skills", /(\d+) skills/g],
    ["vault", /(\d+) entries/g],
  ] as const)("%s", async (id, pattern) => {
    expect(numbers(await pageText(id), pattern)).toContain(countOf(id))
  })
})

describe("agent connections", () => {
  test("the toolbar keeps a New token action while tokens exist", async () => {
    const markup = await pageText("agent", "Connections")
    const toolbar = markup.slice(0, markup.indexOf("MCP clients"))
    expect(toolbar).toContain("New token")
  })

  test("other agent tabs have no New token action", async () => {
    expect(await pageText("agent", "Default")).not.toContain("New token")
  })
})
