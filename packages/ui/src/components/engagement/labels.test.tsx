import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const consts = labelConsts(area)
const euros = (value: number) => `€${value}`

describe("engagement label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual([
      "achievementCanLabels",
      "achievementCardLabels",
      "goalMeterLabels",
      "levelCardLabels",
      "spendBreakdownLabels",
      "supportAmountsLabels",
    ])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test("the default amount error comes from the const", () => {
    const limits = area.defaultAmountLimits
    expect(area.defaultAmountError("empty", limits, euros)).toBe(area.supportAmountsLabels.empty)
    expect(area.defaultAmountError("too-small", limits, euros)).toBe(
      area.supportAmountsLabels.tooSmall(euros(limits.min)),
    )
  })

  test.each([
    [
      "AchievementCan",
      <area.AchievementCan key="c" name="First boot" tier="gold" state="earned" />,
      [area.achievementCanLabels.earned, area.achievementCanLabels.tiers.gold],
    ],
    [
      "AchievementCard",
      <area.AchievementCard key="a" name="First boot" tier="silver" unlocked={false} />,
      [area.achievementCardLabels.locked, area.achievementCardLabels.tiers.silver],
    ],
    [
      "GoalMeter",
      <area.GoalMeter key="g" title="Server" current={3} goal={10} format={euros} />,
      [area.goalMeterLabels.valueText("€3", "€10")],
    ],
    [
      "LevelCard",
      <area.LevelCard key="l" level={4} title="Tinkerer" points={320} nextLevelPoints={500} />,
      [area.levelCardLabels.heading(4, "Tinkerer"), area.levelCardLabels.caption],
    ],
    [
      "SpendBreakdown",
      <area.SpendBreakdown key="s" items={[]} label="Spend" format={euros} />,
      [area.spendBreakdownLabels.emptyText],
    ],
    [
      "SupportAmounts",
      <area.SupportAmounts
        key="m"
        amounts={[]}
        label="Amount"
        customLabel="Other amount"
        defaultValue={{ kind: "custom", text: "abc" }}
      />,
      [area.supportAmountsLabels.invalid],
    ],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
