import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  CallView,
  callViewLabels,
  ContactList,
  contactListLabels,
  Dialpad,
  dialpadLabels,
  LoadMore,
  loadMoreLabels,
  MessageThread,
  messageThreadLabels,
  callCardLabels,
  talkTimelineLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  talkTimelineLabels,
  callCardLabels,
  callViewLabels,
  contactListLabels,
  dialpadLabels,
  loadMoreLabels,
  messageThreadLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

describe("comms labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<CallView status="idle" />)).toContain(callViewLabels.call)
    expect(html(<Dialpad onDigit={noop} />)).toContain(dialpadLabels.label)
    expect(html(<ContactList label="C" contacts={[]} />)).toContain(contactListLabels.emptyTitle)
    expect(html(<LoadMore hasMore onLoadMore={noop} />)).toContain(loadMoreLabels.label)
    expect(
      html(<MessageThread label="T" messages={[{ id: "1", direction: "out", text: "Hi", time: "now" }]} />),
    ).toContain(messageThreadLabels.outLabel)
  })
})
