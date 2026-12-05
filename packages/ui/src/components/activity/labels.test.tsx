import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const noop = () => {}
const consts = labelConsts(area)

describe("activity label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual([
      "activityPanelLabels",
      "activitySectionLabels",
      "liveRunCardLabels",
      "liveRunStackLabels",
      "scheduleRowLabels",
      "supportBannerLabels",
      "updateCardLabels",
    ])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test.each([
    [
      "ActivityPanel",
      <area.ActivityPanel key="p" counts={{ live: 2, queued: 0, scheduled: 0 }} />,
      [area.activityPanelLabels.title, `2 ${area.activityPanelLabels.summaryLabels.live}`],
    ],
    [
      "ActivitySection",
      <area.ActivitySection key="s" maxItems={1} onShowAll={noop}>
        <li>one</li>
        <li>two</li>
        <li>three</li>
      </area.ActivitySection>,
      [area.activitySectionLabels.moreLabel(2)],
    ],
    [
      "ScheduleRow",
      <area.ScheduleRow key="r" label="Backup" at={0} now={60_000} />,
      [area.scheduleRowLabels.overdueLabel],
    ],
    [
      "LiveRunCard",
      <area.LiveRunCard
        key="c"
        skill="Sort mail"
        agent="Agent"
        device="Phone"
        steps={[]}
        onWatch={noop}
        onStop={noop}
      />,
      [area.liveRunCardLabels.statusLabels.live, area.liveRunCardLabels.watchLabel, area.liveRunCardLabels.stopLabel],
    ],
    [
      "LiveRunStack",
      <area.LiveRunStack key="k">
        <p key="a">a</p>
        <p key="b">b</p>
        <p key="c">c</p>
      </area.LiveRunStack>,
      [area.liveRunStackLabels.moreLabel(2)],
    ],
    [
      "SupportBanner",
      <area.SupportBanner key="b" title="Support Popcan" description="Thanks" onDismiss={noop} />,
      [area.supportBannerLabels.dismissLabel, area.supportBannerLabels.toggleLabel],
    ],
    [
      "UpdateCard",
      <area.UpdateCard key="u" kind="portal" title="Popcan 2.0" onUpdate={noop} onLater={noop} />,
      [area.updateCardLabels.updateLabel, area.updateCardLabels.laterLabel],
    ],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
