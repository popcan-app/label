import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { IntegrationOffNotice } from "./integration-off-notice"
import { NewsArticle } from "./news-article"
import { NewsCard, type NewsItem } from "./news-card"
import { NewsList } from "./news-list"
import { PlanTable, type HostingPlan } from "./plan-table"
import { ProviderCard } from "./provider-card"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"

const item = (id: string, patch: Partial<NewsItem> = {}): NewsItem => ({
  id,
  title: `Post ${id}`,
  date: "Dec 4",
  ...patch,
})

const plan = (id: string, patch: Partial<HostingPlan> = {}): HostingPlan => ({
  id,
  name: `Plan ${id}`,
  cpu: "4 vCPU",
  memory: "8 GB",
  disk: "160 GB",
  region: "Frankfurt",
  price: "€9.90",
  href: `https://popcan.app/r/larchbox/${id}`,
  ...patch,
})

describe("NewsCard", () => {
  test("shows date, tag, new marker, unread state and a safe read-more link", () => {
    const markup = html(
      <NewsCard
        title="Popcan 1.4"
        date="Dec 4"
        dateTime="2026-12-04"
        tag={{ label: "Release notes", tone: "primary" }}
        summary="Shared clipboard"
        href="https://popcan.app/news/1"
        isNew
        unread
        onOpen={noop}
      />,
    )
    expect(markup).toContain('data-unread="true"')
    expect(markup).toContain('data-slot="news-card-new"')
    expect(markup).toContain('dateTime="2026-12-04"')
    expect(markup).toContain('href="https://popcan.app/news/1"')
    expect(markup).toContain('rel="noopener noreferrer"')
    expect(markup).toContain(">Unread<")
    expect(markup).toContain("<button")
  })

  test("drops unsafe links and renders hostile text as text", () => {
    const markup = html(<NewsCard title={hostile} summary={hostile} date="d" href="javascript:alert(1)" />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("javascript:")
    expect(markup).not.toContain("<a ")
  })
})

describe("NewsList", () => {
  test("renders, caps and pages", () => {
    const items = Array.from({ length: 12 }, (_, index) => item(String(index)))
    const markup = html(
      <NewsList label="News" items={items} maxItems={5} emptyTitle="None" selectedId="2" hasMore onLoadMore={noop} />,
    )
    expect(markup.match(/data-slot="news-card"/g)?.length).toBe(5)
    expect(markup.match(/data-selected="true"/g)?.length).toBe(1)
    expect(markup).toContain("Load more")
  })

  test.each([
    ["loading", 'role="status"'],
    ["error", 'data-slot="load-error"'],
  ] as const)("%s state", (state, marker) => {
    expect(html(<NewsList label="News" items={[]} emptyTitle="None" state={state} />)).toContain(marker)
  })

  test("empty", () => {
    expect(html(<NewsList label="News" items={[]} emptyTitle="No news yet" />)).toContain("No news yet")
  })
})

describe("NewsArticle", () => {
  test("renders structured blocks and never HTML", () => {
    const markup = html(
      <NewsArticle
        title="Popcan 1.4"
        date="Dec 4"
        blocks={[
          { type: "heading", text: "Clipboard" },
          { type: "paragraph", text: `${hostile}\nline two‮` },
          { type: "list", items: ["one", "two"], ordered: true },
          { type: "code", text: "<script>alert(1)</script>" },
          { type: "note", tone: "warn", title: "Before", text: "Back up" },
          { type: "link", label: "Changelog", href: "https://popcan.app/changelog" },
          { type: "link", label: "Bad", href: "javascript:alert(1)" },
        ]}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).not.toContain("javascript:")
    expect(markup).not.toContain("‮")
    expect(markup).toContain("<ol")
    expect(markup).toContain("<pre")
    expect(markup).toContain('data-tone="warn"')
    expect(markup).toContain('href="https://popcan.app/changelog"')
    expect(markup).toContain(">Bad<")
  })

  test("caps blocks and says so", () => {
    const blocks = Array.from({ length: 20 }, (_, index) => ({ type: "paragraph" as const, text: `P${index}` }))
    const markup = html(
      <NewsArticle title="t" date="d" blocks={blocks} maxBlocks={3} truncatedLabel="Read the rest on popcan.app" />,
    )
    expect(markup).toContain("P2")
    expect(markup).not.toContain("P3<")
    expect(markup).toContain("Read the rest on popcan.app")
  })
})

describe("PlanTable", () => {
  test("renders a captioned table with order links", () => {
    const markup = html(<PlanTable caption="Larchbox plans" plans={[plan("lb-4"), plan("lb-8", { featured: true })]} />)
    expect(markup).toContain("<caption")
    expect(markup.match(/data-slot="plan-table-row"/g)?.length).toBe(2)
    expect(markup).toContain('href="https://popcan.app/r/larchbox/lb-8"')
    expect(markup).toContain('aria-label="Order Plan lb-8"')
    expect(markup).toContain("Fits Popcan best")
  })

  test("disabled tables have no links", () => {
    const markup = html(<PlanTable caption="c" plans={[plan("a")]} disabled />)
    expect(markup).not.toContain("href=")
    expect(markup).toContain('data-disabled="true"')
    const reasoned = html(<PlanTable caption="c" plans={[plan("a")]} disabled disabledReason="Finish setup first" />)
    const id = /<p id="([^"]+)" data-slot="plan-table-reason"/.exec(reasoned)?.[1]
    expect(id).toBeDefined()
    expect(reasoned).toContain(`aria-describedby="${id}"`)
  })

  test("unsafe plan links become disabled buttons and names stay text", () => {
    const markup = html(<PlanTable caption="c" plans={[plan("a", { href: "javascript:alert(1)", name: hostile })]} />)
    expect(markup).not.toContain("javascript:")
    expect(markup).not.toContain("<img")
    const id = /<span id="([^"]+)" class="sr-only">This plan cannot be ordered from here</.exec(markup)?.[1]
    expect(id).toBeDefined()
    expect(markup).toContain(`aria-describedby="${id}"`)
  })

  test("empty and capped", () => {
    expect(html(<PlanTable caption="c" plans={[]} />)).toContain("No plans listed")
    const many = Array.from({ length: 10 }, (_, index) => plan(String(index)))
    expect(html(<PlanTable caption="c" plans={many} maxPlans={4} />).match(/data-slot="plan-table-row"/g)?.length).toBe(
      4,
    )
  })
})

describe("ProviderCard links", () => {
  test("an unsafe link says why the button is disabled", () => {
    const markup = html(<ProviderCard name="Larchbox" href="http://example.com" linkLabel="Visit" />)
    expect(markup).not.toContain("href=")
    const id = /<span id="([^"]+)"[^>]*>This link cannot be opened</.exec(markup)?.[1]
    expect(id).toBeDefined()
    expect(markup).toContain(`aria-describedby="${id}"`)
  })

  test("same-origin links stay in the tab", () => {
    const markup = html(<ProviderCard name="Larchbox" href="/hosting/larchbox" linkLabel="Visit" />)
    expect(markup).toContain('href="/hosting/larchbox"')
    expect(markup).not.toContain('target="_blank"')
  })
})

describe("ProviderCard", () => {
  test("renders name, regions, promo and referral link", () => {
    const markup = html(
      <ProviderCard
        name="Larchbox"
        regions={["Frankfurt", "Helsinki", "Ashburn"]}
        maxRegions={2}
        promo={{ title: "First month free", code: "POPCAN-1M" }}
        href="https://popcan.app/r/larchbox"
        linkLabel="Visit via popcan.app"
      />,
    )
    expect(markup).toContain('href="https://popcan.app/r/larchbox"')
    expect(markup).toContain("+1")
    expect(markup).toContain("POPCAN-1M")
    expect(markup).toContain('data-tone="agent"')
  })

  test("disabled cards drop links, grey out and explain why", () => {
    const markup = html(
      <ProviderCard
        name="Larchbox"
        href="https://popcan.app/r/larchbox"
        promo={{ title: "Promo" }}
        disabled
        disabledReason="The popcan.app link is off"
      />,
    )
    expect(markup).not.toContain("href=")
    expect(markup).toContain('data-disabled="true"')
    expect(markup).toContain("grayscale")
    expect(markup).toContain("The popcan.app link is off")
    expect(markup).toContain('data-tone="neutral"')
    const id = /aria-describedby="([^"]+)"/.exec(markup)?.[1]
    expect(markup).toContain(`id="${id}"`)
  })

  test("multi-line promo text keeps its line breaks", () => {
    const markup = html(
      <ProviderCard
        name="Larchbox"
        promo={{ title: "First month free", text: "Use the code at checkout.\nNew accounts only." }}
      />,
    )
    expect(markup).toMatch(
      /<span[^>]*class="[^"]*whitespace-pre-line[^"]*"[^>]*>Use the code at checkout.\nNew accounts only.<\/span>/,
    )
  })

  test("hostile names stay text", () => {
    expect(html(<ProviderCard name={hostile} description={hostile} />)).not.toContain("<img")
  })
})

describe("IntegrationOffNotice", () => {
  test("explains and offers a settings button", () => {
    const markup = html(
      <IntegrationOffNotice title="Off" description="Turn it on" actionLabel="Open Settings" onOpenSettings={noop} />,
    )
    expect(markup).toContain('data-slot="integration-off-notice"')
    expect(markup).toContain("Open Settings")
    expect(markup).toContain('data-tone="neutral"')
  })
})
