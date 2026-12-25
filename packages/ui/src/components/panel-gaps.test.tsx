import { sampleEntries, sampleFilesNow, storyAt, storyNow, storyZone } from "@popcan/storybook-kit"
import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ChatComposer } from "./agent/chat-composer"
import { WeekGrid } from "./calendar/week-grid"
import { ScreenPreview } from "./device/phone-screens"
import { FilePreview } from "./files/file-preview"
import { NeedsYouRow } from "./needs-you"
import { WidgetStat } from "./widgets/widget-card"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const answers = <button type="button">Pay</button>

test("the big figure of a widget has a line high enough for its letters", () => {
  const markup = html(<WidgetStat value="€87" />)
  expect(markup).toContain("leading-[1.15]")
  expect(markup).not.toContain("leading-none")
})

describe("NeedsYouRow", () => {
  const note = "At most €30. A payment cannot be undone."

  test("a note is shown in full without a press and describes the actions", () => {
    const markup = html(<NeedsYouRow title="Pay €24.90?" detail="Built-in agent" note={note} actions={answers} />)
    const id = /id="([^"]+)" data-slot="needs-you-row-note"/.exec(markup)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(note)
    expect(markup).toContain(`aria-describedby="${id}"`)
    expect(markup).not.toContain('inert=""')
    expect(markup.indexOf(note)).toBeLessThan(markup.indexOf(">Pay<"))
  })

  test("an answered row keeps the place of the note and hides it", () => {
    const markup = html(<NeedsYouRow title="Pay €24.90?" note={note} actions={answers} done="Paid" />)
    expect(markup).toMatch(/needs-you-row-note"[^>]*invisible[^>]*inert=""/)
  })

  test("the title opens the request only when it can", () => {
    expect(html(<NeedsYouRow title="Pay?" onOpen={noop} />)).toMatch(/<button type="button"[^>]*>Pay\?<\/button>/)
    expect(html(<NeedsYouRow title="Pay?" />)).not.toContain("<button")
  })
})

describe("ChatComposer in one line", () => {
  test("has one row, an icon to send with a name, and no second line of controls", () => {
    const markup = html(<ChatComposer variant="line" onSend={noop} onAttach={noop} />)
    expect(markup).toContain('rows="1"')
    expect(markup).toMatch(/aria-label="Send"[^>]*type="submit"|type="submit"[^>]*aria-label="Send"/)
    expect(markup).not.toContain(">Send<")
    expect(markup.indexOf("Attach a file")).toBeLessThan(markup.indexOf("<textarea"))
  })

  test("the other looks keep two rows and the word", () => {
    const markup = html(<ChatComposer onSend={noop} />)
    expect(markup).toContain('rows="2"')
    expect(markup).toContain(">Send<")
  })
})

const event = (id: string, minutes: number) => ({
  id,
  title: id,
  start: storyAt(0, 9),
  end: storyAt(0, 9) + minutes * 60_000,
})

const week = (minutes: number) =>
  html(<WeekGrid events={[event("Call", minutes)]} anchor={storyNow} now={storyNow} timeZone={storyZone} />)

test("an event of 30 minutes has its title and time in one line, a longer one in two", () => {
  expect(week(30)).toContain('data-short="true"')
  expect(week(30)).toMatch(/flex items-center[^"]*"[^>]*title="Call"|title="Call"[^>]*flex items-center/)
  expect(week(60)).not.toContain("data-short")
})

test("a screen preview without an action leaves no room for one", () => {
  expect(html(<ScreenPreview title="Groceries" />)).not.toContain("min-h-8")
  expect(html(<ScreenPreview title="Groceries" onOpenTask={noop} />)).toContain("min-h-8")
})

test("a file preview with plain rows has no box, names the size once and can leave its header to the page", () => {
  const entry = sampleEntries.find(({ kind }) => kind === "text")
  const markup = html(<FilePreview entry={entry} now={sampleFilesNow} rows="plain" hideHeader />)
  expect(markup).toContain('data-rows="plain"')
  expect(markup).toContain(">Size<")
  expect(markup).not.toContain("file-preview-header")
  const boxed = html(<FilePreview entry={entry} now={sampleFilesNow} />)
  expect(boxed).toContain('data-rows="box"')
  expect(boxed).not.toContain(">Size<")
})
