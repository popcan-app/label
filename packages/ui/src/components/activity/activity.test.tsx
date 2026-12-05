import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ActivityPanel, ActivitySection } from "./activity-panel"
import { QueueRow, ScheduleRow } from "./activity-row"
import { LiveRunCard, type LiveRunStep } from "./live-run-card"
import { LiveRunStack } from "./live-run-stack"
import { SupportBanner } from "./support-banner"
import { UpdateCard } from "./update-card"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>‮evil<script>alert(1)</script>"

const steps: LiveRunStep[] = Array.from({ length: 6 }, (_, index) => ({
  id: `s${index}`,
  label: `Step label ${index + 1}`,
  detail: `tap id=item_${index + 1}`,
}))

const previewMark = <i data-testid="preview" />

const card = <LiveRunCard skill="Shop: weekly order" agent="Built-in agent" device="Tablet" steps={steps} />

describe("ActivityPanel", () => {
  test("has a sticky header with a live summary and an expanded body", () => {
    const markup = html(
      <ActivityPanel counts={{ live: 2, queued: 1, scheduled: 0 }}>
        <p>body</p>
      </ActivityPanel>,
    )
    expect(markup).toMatch(/<section data-slot="activity-panel" data-state="open" aria-labelledby="[^"]+"/)
    expect(markup).toContain('data-slot="activity-panel-header"')
    expect(markup).not.toContain("aria-expanded")
    expect(markup).toContain('role="status"')
    expect(markup).toContain("2 live · 1 queued")
    expect(markup).toContain("<p>body</p>")
    expect(markup).not.toContain('data-slot="activity-panel-empty"')
  })

  test("shows the empty state when nothing is counted", () => {
    const markup = html(<ActivityPanel counts={{ live: 0, queued: 0, scheduled: 0 }} emptyTitle="Nothing running" />)
    expect(markup).toContain('data-slot="activity-panel-empty"')
    expect(markup).toContain("Nothing running")
  })

  test("a collapsible panel has a toggle and a closed one renders no body", () => {
    const open = html(
      <ActivityPanel counts={{ live: 1, queued: 0, scheduled: 0 }} collapsible>
        <p>body</p>
      </ActivityPanel>,
    )
    expect(open).toContain('aria-expanded="true"')
    const markup = html(
      <ActivityPanel counts={{ live: 1, queued: 0, scheduled: 0 }} collapsible open={false} onOpenChange={noop}>
        <p>body</p>
      </ActivityPanel>,
    )
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).not.toContain("<p>body</p>")
  })

  test("a panel that is not collapsible ignores open", () => {
    const markup = html(
      <ActivityPanel counts={{ live: 1, queued: 0, scheduled: 0 }} open={false} onOpenChange={noop}>
        <p>body</p>
      </ActivityPanel>,
    )
    expect(markup).toContain("<p>body</p>")
  })
})

describe("ActivitySection", () => {
  test("caps its rows and says how many are left", () => {
    const markup = html(
      <ActivitySection label="Up next" maxItems={2} onShowAll={noop}>
        <QueueRow label="One" />
        <QueueRow label="Two" />
        <QueueRow label="Three" />
      </ActivitySection>,
    )
    expect(markup.match(/data-slot="queue-row"/g)?.length).toBe(2)
    expect(markup).toContain("1 more")
    expect(markup).toMatch(/<button type="button" data-slot="activity-section-more"/)
    expect(markup).toMatch(/<ul aria-labelledby="[^"]+"/)
  })

  test("renders nothing without rows", () => {
    expect(html(<ActivitySection label="Up next" />)).toBe("")
  })
})

describe("LiveRunCard", () => {
  test("caps steps, marks the current one and counts", () => {
    const markup = html(
      <LiveRunCard
        skill="Shop: weekly order"
        agent="Built-in agent"
        device="Tablet"
        app={{ name: "Notewise", icon: <span data-testid="app-icon">N</span> }}
        steps={steps}
        totalSteps={8}
        maxSteps={3}
        onWatch={noop}
        onStop={noop}
      />,
    )
    expect(markup).toMatch(/<article data-slot="live-run-card" data-status="live" aria-labelledby="[^"]+"/)
    expect(markup).toContain("3 earlier steps")
    expect(markup.match(/data-slot="live-run-step"/g)?.length).toBe(3)
    expect(markup.match(/aria-current="step"/g)?.length).toBe(1)
    expect(markup).toContain("tap id=item_6")
    expect(markup).not.toContain("tap id=item_5")
    expect(markup).toContain("Step 6 of 8")
    expect(markup).toContain('role="progressbar"')
    expect(markup).toContain('aria-label="Stop"')
    expect(markup).toContain(">Watch<")
    expect(markup).toContain("<bdi")
    expect(markup).toContain('data-slot="live-run-card-app"')
    expect(markup).toContain('data-testid="app-icon"')
    expect(markup).toContain("Built-in agent</bdi> · <bdi>Tablet")
    expect(markup).toContain("motion-safe:animate-pulse")
  })

  test("the earlier-step count is for screen readers only", () => {
    const markup = html(<LiveRunCard skill="S" agent="A" device="D" steps={steps} maxSteps={2} />)
    expect(markup).toMatch(/data-slot="live-run-card-earlier" class="sr-only">4 earlier steps</)
  })

  test("a finished run has no current step and no stop", () => {
    const markup = html(<LiveRunCard skill="S" agent="A" device="D" steps={steps} status="done" onStop={noop} />)
    expect(markup).toContain('data-status="done"')
    expect(markup).not.toContain('aria-current="step"')
    expect(markup).not.toContain('aria-label="Stop"')
    expect(markup).toContain("Step 6<")
    expect(markup).not.toContain('role="progressbar"')
  })

  test("a failed run names the failed step for screen readers", () => {
    const markup = html(
      <LiveRunCard skill="S" agent="A" device="D" steps={steps} status="failed" failedStepLabel="Failed step" />,
    )
    expect(markup).toContain('data-state="failed"')
    expect(markup).toContain("Failed step")
  })

  test("zero steps renders no timeline", () => {
    const markup = html(<LiveRunCard skill="S" agent="A" device="D" steps={[]} />)
    expect(markup).not.toContain('data-slot="live-run-card-steps"')
    expect(markup).toContain("Step 0")
  })
})

describe("LiveRunStack", () => {
  test("collapsed stacks the rest behind the first card, inert, with a toggle", () => {
    const markup = html(
      <LiveRunStack preview={previewMark}>
        {card}
        {card}
        {card}
      </LiveRunStack>,
    )
    expect(markup).toContain('data-state="closed"')
    expect(markup.match(/data-slot="live-run-card"/g)?.length).toBe(3)
    expect(markup.match(/data-behind="true"/g)?.length).toBe(2)
    expect(markup.match(/inert=""/g)?.length).toBe(2)
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).toContain("2 more working")
    expect(markup).toContain('data-testid="preview"')
  })

  test("two runs sit side by side without a toggle unless asked", () => {
    const two = html(
      <LiveRunStack>
        {card}
        {card}
      </LiveRunStack>,
    )
    expect(two).not.toContain("data-behind")
    expect(two).not.toContain("live-run-stack-toggle")
    const stacked = html(
      <LiveRunStack minStacked={2}>
        {card}
        {card}
      </LiveRunStack>,
    )
    expect(stacked).toContain('data-behind="true"')
    expect(stacked).toContain("1 more working")
  })

  test("expanded shows up to maxItems cards", () => {
    const markup = html(
      <LiveRunStack expanded maxItems={2} onExpandedChange={noop}>
        {card}
        {card}
        {card}
      </LiveRunStack>,
    )
    expect(markup.match(/data-slot="live-run-card"/g)?.length).toBe(2)
    expect(markup).not.toContain("data-behind")
    expect(markup).toContain("1 more not shown")
    expect(markup).toContain('aria-expanded="true"')
  })

  test("a single card has no toggle", () => {
    expect(html(<LiveRunStack>{card}</LiveRunStack>)).not.toContain("live-run-stack-toggle")
  })
})

describe("Rows", () => {
  test("schedule rows format epochs into a time element", () => {
    const markup = html(
      <ul>
        <ScheduleRow label="Daily backup" at={Date.UTC(2026, 11, 4, 18, 0)} now={Date.UTC(2026, 11, 4, 9, 0)} />
        <ScheduleRow label="Late" at={0} now={Date.UTC(2026, 11, 4, 9, 0)} />
        <ScheduleRow label="Fixed" time="04:00" />
      </ul>,
    )
    expect(markup).toContain('<time data-slot="schedule-row-time" dateTime="2026-12-04T18:00:00.000Z"')
    expect(markup).toContain(">18:00<")
    expect(markup).toContain('data-overdue="true"')
    expect(markup).toContain(">Overdue<")
    expect(markup).toContain(">04:00<")
  })

  test("an invalid clock is not overdue", () => {
    const markup = html(
      <ul>
        <ScheduleRow label="Broken" at={Date.UTC(2026, 11, 4, 9, 0)} now={9e15} />
      </ul>,
    )
    expect(markup).not.toContain("data-overdue")
    expect(markup).toContain(">—<")
  })

  test("queue rows show their position and keep the description out of sight", () => {
    const markup = html(
      <ul>
        <QueueRow label="Weekly digest" description="Tablet" position="next" />
      </ul>,
    )
    expect(markup).toContain('<li data-slot="queue-row"')
    expect(markup).toContain('data-slot="queue-row-position"')
    expect(markup).toContain('title="Weekly digest · Tablet"')
    expect(markup).toContain('<span class="sr-only">, Tablet</span>')
  })
})

describe("UpdateCard", () => {
  test("available shows changelog and both actions", () => {
    const markup = html(
      <UpdateCard
        kind="portal"
        title="Portal 2.4 is available"
        version="2.4.0"
        changelogHref="https://popcan.app/changelog"
        onUpdate={noop}
        onLater={noop}
      />,
    )
    expect(markup).toContain('data-slot="update-card"')
    expect(markup).toContain('data-slot="update-card-header"')
    expect(markup).toContain('href="https://popcan.app/changelog"')
    expect(markup).toContain('rel="noreferrer noopener"')
    expect(markup).toContain(">Update<")
    expect(markup).toContain(">Later<")
  })

  test("updating shows progress and blocks Later", () => {
    const markup = html(
      <UpdateCard kind="image" title="Image 16.2" state="updating" progress={42.4} onUpdate={noop} onLater={noop} />,
    )
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain("Updating 42%")
    expect(markup).toContain('role="progressbar"')
    expect(markup).toMatch(/disabled=""[^>]*>.*Later/)
  })

  test("failed shows the error and a retry", () => {
    const markup = html(
      <UpdateCard kind="image" title="Image 16.2" state="failed" error="Not enough space" onUpdate={noop} />,
    )
    expect(markup).toContain('role="alert"')
    expect(markup).toContain("Not enough space")
    expect(markup).toContain(">Try again<")
  })

  test("a notice has a subtitle, a dismiss and no toggle", () => {
    const markup = html(
      <UpdateCard kind="portal" title="Portal 2.4 is available" subtitle="Smoother streams" onDismiss={noop} />,
    )
    expect(markup).toContain("Smoother streams")
    expect(markup).toContain('aria-label="Dismiss update"')
    expect(markup).not.toContain("aria-expanded")
    expect(markup).not.toContain('data-slot="update-card-body"')
  })

  test("collapsed hides the body", () => {
    const markup = html(<UpdateCard kind="portal" title="Portal" defaultOpen={false} onUpdate={noop} />)
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).not.toContain(">Update<")
  })
})

describe("SupportBanner", () => {
  test("has a dismiss button and a link action", () => {
    const markup = html(
      <SupportBanner
        title="Support Popcan"
        description="Independent."
        actionLabel="Support"
        actionHref="#support"
        onDismiss={noop}
      />,
    )
    expect(markup).toContain('data-slot="support-banner"')
    expect(markup).toContain('aria-label="Dismiss"')
    expect(markup).toContain('href="#support"')
  })

  test("without a body there is no toggle", () => {
    expect(html(<SupportBanner title="Thanks" />)).not.toContain("aria-expanded")
  })
})

describe("Hostile text", () => {
  test("is escaped everywhere", () => {
    const markup = html(
      <ActivityPanel counts={{ live: 1, queued: 1, scheduled: 1 }} title={hostile} emptyTitle={hostile}>
        <LiveRunCard
          skill={hostile}
          agent={hostile}
          device={hostile}
          app={{ name: hostile }}
          steps={[{ id: hostile, label: hostile, detail: hostile }]}
        />
        <ActivitySection label={hostile}>
          <QueueRow label={hostile} description={hostile} position={hostile} />
          <ScheduleRow label={hostile} time={hostile} />
        </ActivitySection>
        <UpdateCard kind="portal" title={hostile} subtitle={hostile} version={hostile} description={hostile} />
        <SupportBanner title={hostile} description={hostile} />
      </ActivityPanel>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain("&lt;img src=x onerror=alert(1)&gt;")
    expect(markup).toContain('dir="auto"')
  })
})
