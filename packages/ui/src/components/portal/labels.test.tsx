import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const noop = () => {}
const consts = labelConsts(area)

describe("portal label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual([
      "newsArticleLabels",
      "newsCardLabels",
      "newsListLabels",
      "planTableLabels",
      "providerCardLabels",
    ])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test.each([
    [
      "NewsArticle",
      <area.NewsArticle key="a" title="Release" date="Today" blocks={[]} onBack={noop} />,
      [area.newsArticleLabels.backLabel],
    ],
    [
      "NewsCard",
      <area.NewsCard key="c" title="Release" date="Today" href="https://example.com/news" isNew />,
      [area.newsCardLabels.readMore, area.newsCardLabels.newMarker],
    ],
    [
      "NewsList",
      <area.NewsList key="l" label="News" items={[]} emptyTitle="None" state="loading" />,
      [area.newsListLabels.loadingLabel],
    ],
    [
      "NewsList count",
      <area.NewsList
        key="n"
        label="News"
        items={[{ id: "n1", title: "Release", date: "Today" }]}
        emptyTitle="None"
        totalCount={3}
      />,
      [area.newsListLabels.postCount(3)],
    ],
    ["PlanTable", <area.PlanTable key="p" caption="Plans" plans={[]} />, [area.planTableLabels.empty]],
    [
      "ProviderCard",
      <area.ProviderCard key="v" name="Larchbox" href="https://example.com/host" />,
      [area.providerCardLabels.linkLabel],
    ],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
