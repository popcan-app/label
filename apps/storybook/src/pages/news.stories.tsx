import { sampleNews, sampleNewsArticle } from "@popcan/storybook-kit"
import {
  IntegrationOffNotice,
  NewsArticle,
  NewsList,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsRow,
  Switch,
  type NewsBlock,
  type NewsItem,
  type NewsListState,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Globe, Newspaper, Trophy } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Filter = "all" | "Release notes" | "Image update" | "Tip" | "Product"

const FILTERS: readonly [Filter, string][] = [
  ["all", "All"],
  ["Release notes", "Releases"],
  ["Image update", "Images"],
  ["Tip", "Tips"],
  ["Product", "Product"],
]

const NEWS: readonly NewsItem[] = sampleNews

function isFilter(value: string): value is Filter {
  return FILTERS.some(([id]) => id === value)
}

function articleOf(item: NewsItem): { blocks: readonly NewsBlock[] } {
  if (item.id === "n1") return sampleNewsArticle
  return {
    blocks: [
      { type: "paragraph", text: item.summary ?? "" },
      { type: "link", label: "Read it on popcan.app", href: item.href ?? "https://popcan.app/news" },
    ],
  }
}

const newsIcon = <Newspaper />
const trophyIcon = <Trophy />
const addressIcon = <Globe />

interface NewsPageProps {
  initialSelected?: string
  linkOn?: boolean
  state?: NewsListState
}

function NewsPage({ initialSelected = "n1", linkOn = true, state = "ready" }: NewsPageProps) {
  const [filter, setFilter] = useState<Filter>("all")
  const [selected, setSelected] = useState(initialSelected)
  const [read, setRead] = useState<readonly string[]>([])
  const items = useMemo(
    () =>
      (linkOn ? NEWS : [])
        .filter((n) => filter === "all" || n.tag?.label === filter)
        .map((n) => Object.assign({}, n, { unread: Boolean(n.unread) && !read.includes(n.id) })),
    [filter, linkOn, read],
  )
  const unread = items.filter((n) => n.unread).length
  const current = linkOn ? NEWS.find((n) => n.id === selected) : undefined
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="News filter" value={filter} onValueChange={(v) => isFilter(v) && setFilter(v)}>
        {FILTERS.map(([id, label]) => (
          <SegmentedControlItem key={id} value={id}>
            {label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    ),
    [filter],
  )
  return (
    <PageShell
      section="news"
      title="News"
      subtitle="Releases, image updates and tips from popcan.app"
      tabs={linkOn ? tabs : undefined}
      status={linkOn ? `${unread} new · checked 2 h ago · popcan.app link on` : "popcan.app link off"}
    >
      <div className="grid h-full min-h-0 grid-cols-[minmax(18rem,26rem)_minmax(0,1fr)]">
        <div className="grid min-h-0 content-start gap-3 overflow-y-auto border-e border-border bg-background p-3">
          {!linkOn && (
            <IntegrationOffNotice
              title="The popcan.app link is off"
              description="News, achievements and the address under cans.page come from popcan.app. Nothing is fetched while the link is off."
              actionLabel="Open Settings"
              onOpenSettings={fn()}
            />
          )}
          <NewsList
            headingAs="h2"
            label="News"
            items={items}
            selectedId={current?.id}
            onOpen={(id) => {
              setSelected(id)
              setRead((r) => (r.includes(id) ? r : [...r, id]))
            }}
            state={linkOn ? state : "ready"}
            error="popcan.app did not answer. Popcan tries again in an hour."
            onRetry={fn()}
            emptyTitle={linkOn ? "No news in this filter" : "No news while the link is off"}
            emptyDescription={linkOn ? "Pick another filter." : "Turn the link on in Settings to get posts."}
            totalCount={linkOn ? items.length : undefined}
          />
          <SettingsGroup title="What the popcan.app link brings" headingAs="h2">
            <SettingsRow icon={newsIcon} iconTone="primary" label="News" description="Posts, release notes and tips">
              <Switch aria-label="News from popcan.app" checked={linkOn} disabled={!linkOn} onCheckedChange={fn()} />
            </SettingsRow>
            <SettingsRow
              icon={trophyIcon}
              iconTone="agent"
              label="Achievements"
              description="Counted on your server, shown here"
            >
              <Switch aria-label="Achievements" checked={linkOn} disabled={!linkOn} onCheckedChange={fn()} />
            </SettingsRow>
            <SettingsRow
              icon={addressIcon}
              iconTone="ok"
              label="Address under cans.page"
              description={linkOn ? "Reach the panel at home-7f3a.cans.page" : "Off"}
            >
              <Switch aria-label="Address under cans.page" checked={false} disabled={!linkOn} onCheckedChange={fn()} />
            </SettingsRow>
          </SettingsGroup>
        </div>
        <div className="min-h-0 overflow-y-auto">
          <div className="grid max-w-180 min-w-0 px-6 pt-5 pb-10">
            {current ? (
              <NewsArticle
                key={current.id}
                title={current.title}
                date={current.date}
                dateTime={current.dateTime}
                tag={current.tag}
                blocks={articleOf(current).blocks}
                truncatedLabel="The rest of this post is on popcan.app"
              />
            ) : null}
          </div>
        </div>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/News",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <NewsPage /> }

export const ImageUpdate: Story = { render: () => <NewsPage initialSelected="n2" /> }

export const Loading: Story = { render: () => <NewsPage state="loading" /> }

export const LoadFailed: Story = { render: () => <NewsPage state="error" /> }

export const LinkOff: Story = { render: () => <NewsPage linkOn={false} /> }
