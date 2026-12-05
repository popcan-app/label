import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AchievementCard } from "./achievement-card"
import { formatMinor } from "./engagement-format"
import { GoalMeter } from "./goal-meter"
import { LevelRing } from "./level-ring"
import { capacityWidths, SpendBreakdown } from "./spend-breakdown"
import { selectionAmount, SupportAmounts } from "./support-amounts"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>‮evil<script>alert(1)</script>"
const money = (value: number) => formatMinor(value, { symbol: "$", trimWholeZeros: false })

describe("AchievementCard", () => {
  test("unlocked shows tier text, shape and date", () => {
    const markup = html(
      <AchievementCard name="First boot" tier="gold" unlocked unlockedAt={Date.UTC(2026, 10, 18)} points={50} />,
    )
    expect(markup).toContain('data-slot="achievement-card"')
    expect(markup).toContain('data-state="unlocked"')
    expect(markup).toContain('aria-label="First boot, Unlocked"')
    expect(markup).toContain('data-tier="gold"')
    expect(markup).toContain(">Gold<")
    expect(markup).toContain("Nov 18, 2026")
    expect(markup).toContain("50 points")
    expect(markup).not.toContain('role="meter"')
  })

  test("locked shows progress through a meter and clamps it", () => {
    const markup = html(
      <AchievementCard name="Night owl" tier="silver" unlocked={false} progress={{ value: 40, max: 30 }} />,
    )
    expect(markup).toContain('data-state="locked"')
    expect(markup).toContain('role="meter"')
    expect(markup).toContain('aria-valuenow="30"')
    expect(markup).toContain("30 / 30")
    expect(markup).toContain(">Silver<")
  })

  test("locked without progress says locked and custom labels apply", () => {
    const markup = html(
      <AchievementCard
        name="???"
        tier="bronze"
        unlocked={false}
        progress={{ value: 0, max: 0 }}
        labels={{ locked: "Hidden" }}
      />,
    )
    expect(markup).not.toContain('role="meter"')
    expect(markup).toContain("Hidden")
  })
})

const leak = <i>leaked-icon</i>

describe("AchievementCard secret", () => {
  test("a locked secret hides name, description, icon and progress", () => {
    const markup = html(
      <AchievementCard
        name="Real name"
        description="Real description"
        tier="platinum"
        unlocked={false}
        secret
        icon={leak}
        points={100}
        progress={{ value: 3, max: 5 }}
      />,
    )
    expect(markup).toContain('data-state="secret"')
    expect(markup).toContain('data-secret="true"')
    expect(markup).toContain('aria-label="Secret achievement, Secret"')
    expect(markup).toContain(">???<")
    expect(markup).toContain("Keep going to find out.")
    expect(markup).toContain("100 points")
    expect(markup).not.toContain("Real name")
    expect(markup).not.toContain("Real description")
    expect(markup).not.toContain("leaked-icon")
    expect(markup).not.toContain('role="meter"')
    expect(markup).not.toContain("3 / 5")
  })

  test("a hint replaces the default teaser and labels translate", () => {
    const markup = html(
      <AchievementCard
        name="Real name"
        tier="gold"
        unlocked={false}
        secret
        hint="Try it after midnight."
        labels={{ secretName: "Geheim", secret: "Versteckt", secretMask: "…" }}
      />,
    )
    expect(markup).toContain("Try it after midnight.")
    expect(markup).toContain('aria-label="Geheim, Versteckt"')
    expect(markup).not.toContain("Keep going to find out.")
  })

  test("an earned secret reveals itself and keeps a secret mark", () => {
    const markup = html(
      <AchievementCard
        name="Night shift"
        description="Run a task at 3 am."
        tier="gold"
        unlocked
        secret
        hint="Unused hint"
        icon={leak}
      />,
    )
    expect(markup).toContain('data-state="unlocked"')
    expect(markup).toContain('aria-label="Night shift, Unlocked"')
    expect(markup).toContain("Run a task at 3 am.")
    expect(markup).toContain("leaked-icon")
    expect(markup).toContain(">Secret<")
    expect(markup).not.toContain("Unused hint")
  })

  test("hostile hints render as text", () => {
    const markup = html(<AchievementCard name="x" tier="gold" unlocked={false} secret hint={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

const badgeIcon = <i>ic</i>

describe("AchievementCard look", () => {
  test("unlocked badges use the tier metal, locked ones stay muted with their icon", () => {
    const got = html(<AchievementCard name="Gold" tier="platinum" unlocked icon={badgeIcon} />)
    expect(got).toContain("from-tier-platinum")
    expect(got).toContain(">Platinum<")
    const locked = html(<AchievementCard name="L" tier="gold" unlocked={false} icon={badgeIcon} />)
    expect(locked).toContain("bg-muted text-muted-foreground")
    expect(locked).toContain("<i>ic</i>")
    expect(locked).toContain("Hidden")
  })
})

describe("SpendBreakdown rows", () => {
  test("rows give each item its own bar and share", () => {
    const markup = html(
      <SpendBreakdown
        variant="rows"
        items={[
          { id: "a", label: "Devices", value: 38, tone: "primary" },
          { id: "b", label: "Time", value: 62, tone: "brand" },
        ]}
        label="Where the money goes"
        format={money}
      />,
    )
    expect(markup).toContain('data-variant="rows"')
    expect(markup.match(/data-slot="spend-breakdown-segment"/g)?.length).toBe(2)
    expect(markup).toContain("62%")
    expect(markup).toContain("bg-brand")
    expect(html(<SpendBreakdown variant="rows" items={[]} label="S" format={money} />)).toContain(
      "spend-breakdown-empty",
    )
  })
})

describe("LevelRing", () => {
  test("is a labelled meter with the level number", () => {
    const markup = html(<LevelRing level={4} value={60} max={100} label="Level 4, 60 of 100 points" caption="Level" />)
    expect(markup).toContain('data-slot="level-ring"')
    expect(markup).toContain('role="meter"')
    expect(markup).toContain('aria-label="Level 4, 60 of 100 points"')
    expect(markup).toContain('aria-valuenow="60"')
    expect(markup).toMatch(/>4<\/span>/)
  })

  test("garbage numbers render as zero", () => {
    const markup = html(<LevelRing level={Number.NaN} value={Number.NaN} max={-1} label="L" />)
    expect(markup).toContain('aria-valuemax="0"')
    expect(markup).toContain('aria-valuenow="0"')
    expect(markup).toMatch(/>0<\/span>/)
  })
})

describe("SupportAmounts", () => {
  const amounts = [300, 500, 1000, 2500]

  test("renders presets as a labelled radio group with one checked", () => {
    const markup = html(
      <SupportAmounts
        amounts={amounts}
        defaultValue={{ kind: "preset", amount: 500 }}
        label="Amount"
        customLabel="Other amount"
        periodText="a month"
      />,
    )
    expect(markup).toMatch(/role="radiogroup"[^>]*aria-label="Amount"|aria-label="Amount"[^>]*role="radiogroup"/)
    expect(markup).not.toContain('class="sr-only"')
    expect(markup.match(/role="radio"/g)?.length).toBe(4)
    expect(markup.match(/aria-checked="true"/g)?.length).toBe(1)
    expect(markup).toContain("€5")
    expect(markup).toContain('inputMode="decimal"')
    expect(markup).toContain('maxLength="16"')
    expect(markup).not.toContain('aria-invalid="true"')
  })

  test("custom garbage shows a linked error and unchecks presets", () => {
    const markup = html(
      <SupportAmounts
        amounts={amounts}
        value={{ kind: "custom", text: "1e9" }}
        label="Amount"
        customLabel="Other amount"
      />,
    )
    expect(markup).not.toContain('aria-checked="true"')
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain('data-slot="field-error"')
    expect(markup).toContain("Use digits and one decimal point")
  })

  test("caps the presets and drops invalid ones", () => {
    const many = [Number.NaN, -1, 1.5, ...Array.from({ length: 20 }, (_, index) => (index + 1) * 100)]
    const markup = html(<SupportAmounts amounts={many} label="Amount" customLabel="Other" />)
    expect(markup.match(/role="radio"/g)?.length).toBe(8)
  })

  test("with no presets only the custom field remains", () => {
    const markup = html(<SupportAmounts amounts={[]} label="Amount" customLabel="Other" />)
    expect(markup).not.toContain('role="radiogroup"')
    expect(markup).toContain('data-slot="input"')
  })

  test("selectionAmount parses and caps", () => {
    expect(selectionAmount({ kind: "preset", amount: 500 })).toEqual({ ok: true, amount: 500 })
    expect(selectionAmount({ kind: "preset", amount: Number.NaN })).toEqual({ ok: false, error: "invalid" })
    expect(selectionAmount({ kind: "custom", text: "20" })).toEqual({ ok: true, amount: 2000 })
    expect(selectionAmount({ kind: "custom", text: "5000" })).toEqual({ ok: false, error: "too-large" })
  })
})

describe("SpendBreakdown", () => {
  const items = [
    { id: "opus", label: "Opus", value: 984 },
    { id: "sonnet", label: "Sonnet", value: 412 },
    { id: "haiku", label: "Haiku", value: 86 },
    { id: "local", label: "Local", value: 0 },
  ]

  test("bar and legend carry text values that sum to 100", () => {
    const markup = html(<SpendBreakdown items={items} label="Spend by model" format={money} />)
    expect(markup).toContain('data-slot="spend-breakdown"')
    expect(markup).toContain('role="img"')
    expect(markup).toContain("Opus 66.4%, Sonnet 27.8%, Haiku 5.8%, Local 0%")
    expect(markup.match(/data-slot="spend-breakdown-segment"/g)?.length).toBe(3)
    expect(markup.match(/data-slot="spend-breakdown-item"/g)?.length).toBe(4)
    expect(markup).toContain("$9.84")
  })

  test("folds extra items into Other", () => {
    const many = Array.from({ length: 30 }, (_, index) => ({ id: `i${index}`, label: `Item ${index}`, value: 1 }))
    const markup = html(<SpendBreakdown items={many} label="Spend" format={money} maxItems={5} />)
    expect(markup.match(/data-slot="spend-breakdown-item"/g)?.length).toBe(5)
    expect(markup).toContain("Other")
  })

  test("duplicate ids keep their own tones and details", () => {
    const markup = html(
      <SpendBreakdown
        items={[
          { id: "same", label: "First", value: 1, tone: "agent", detail: "Detail one" },
          { id: "same", label: "Second", value: 1, tone: "ok", detail: "Detail two" },
        ]}
        label="Spend"
        format={money}
      />,
    )
    expect(markup).toContain("bg-agent")
    expect(markup).toContain("bg-ok")
    expect(markup).toContain("Detail one")
    expect(markup).toContain("Detail two")
  })

  test("empty shows the empty text", () => {
    const markup = html(<SpendBreakdown items={[]} label="Spend" format={money} emptyText="No spend yet" />)
    expect(markup).toContain('data-slot="spend-breakdown-empty"')
    expect(markup).toContain("No spend yet")
    expect(markup).not.toContain("spend-breakdown-legend")
  })
})

describe("GoalMeter", () => {
  test("shows current of goal and percent", () => {
    const markup = html(<GoalMeter title="Tablet image" current={41_200} goal={60_000} format={formatMinor} />)
    expect(markup).toContain('data-state="open"')
    const titleId = markup.match(/<h3 id="([^"]+)"/)?.[1]
    expect(titleId).toBeTruthy()
    expect(markup).toContain(`aria-labelledby="${titleId}"`)
    expect(markup).toContain("€412 of €600")
    expect(markup).toContain("68%")
    expect(markup).toContain('role="meter"')
  })

  test("reached says so in text", () => {
    const markup = html(
      <GoalMeter title="Goal" current={70_000} goal={60_000} format={formatMinor} reachedText="Goal reached" />,
    )
    expect(markup).toContain('data-state="reached"')
    expect(markup).toContain("Goal reached")
    expect(markup).toContain('data-tone="ok"')
  })

  test("zero goal stays open at 0%", () => {
    const markup = html(<GoalMeter title="Goal" current={5} goal={0} format={formatMinor} />)
    expect(markup).toContain('data-state="open"')
    expect(markup).toContain("0%")
  })
})

describe("Hostile text", () => {
  test("is escaped everywhere", () => {
    const markup = html(
      <>
        <AchievementCard name={hostile} description={hostile} tier="gold" unlocked unlockedText={hostile} />
        <AchievementCard name={hostile} tier="bronze" unlocked={false} progress={{ value: 1, max: 2 }} />
        <LevelRing level={1} value={1} max={2} label={hostile} caption={hostile} />
        <SupportAmounts
          amounts={[500]}
          value={{ kind: "custom", text: hostile }}
          label={hostile}
          customLabel={hostile}
          periodText={hostile}
        />
        <SpendBreakdown
          items={[{ id: hostile, label: hostile, value: 1, detail: hostile }]}
          label={hostile}
          format={money}
        />
        <GoalMeter title={hostile} current={1} goal={2} format={money} meta={hostile} />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

const gb = (value: number) => `${value} GB`
const totalSummary = <b>28 GB of 64 GB</b>

describe("SpendBreakdown storage options", () => {
  const parts = [
    { id: "devices", label: "Devices", value: 18, tone: "primary" as const },
    { id: "backups", label: "Backups", value: 9, tone: "agent" as const },
  ]

  test("capacity scales segments to the whole disk and names the free space", () => {
    const markup = html(<SpendBreakdown items={parts} label="Storage" format={gb} capacity={60} />)
    expect(markup).toContain('style="width:30%"')
    expect(markup).toContain('style="width:15%"')
    expect(markup).toContain('aria-label="Storage: Devices 18 GB, Backups 9 GB, 33 GB free"')
  })

  test("an empty disk with a capacity still says how much is free", () => {
    const markup = html(<SpendBreakdown items={[]} label="Storage" format={gb} capacity={64} legend="none" />)
    expect(markup).toContain("64 GB free")
    expect(markup).not.toContain("spend-breakdown-empty")
  })

  test("inline legend without shares shows label and value only", () => {
    const markup = html(<SpendBreakdown items={parts} label="Storage" format={gb} legend="inline" showShares={false} />)
    expect(markup).toContain('data-legend="inline"')
    expect(markup).toContain("18 GB")
    expect(markup).not.toContain(">66.7%<")
  })

  test("no legend renders the bar alone", () => {
    const markup = html(<SpendBreakdown items={parts} label="Storage" format={gb} legend="none" />)
    expect(markup).toContain("spend-breakdown-bar")
    expect(markup).not.toContain("spend-breakdown-legend")
  })

  test("item actions get their own column and a summary replaces the total line", () => {
    const markup = html(
      <SpendBreakdown
        items={[...parts, { id: "cache", label: "Cache", value: 1, action: <button type="button">Clear</button> }]}
        label="Storage"
        format={gb}
        totalLabel="Total"
        summary={totalSummary}
        showShares={false}
      />,
    )
    expect(markup).toContain('data-slot="spend-breakdown-summary"')
    expect(markup).not.toContain("spend-breakdown-total")
    expect(markup.match(/data-slot="spend-breakdown-action"/g)?.length).toBe(3)
    expect(markup).toContain("grid-cols-[auto_minmax(0,1fr)_auto_auto]")
    expect(markup).toContain("<button")
  })
})

describe("capacityWidths", () => {
  test.each([
    [[10, 20], 100, [10, 20]],
    [[80, 80], 100, [80, 20]],
    [[-5, Number.NaN, 50], 100, [0, 0, 50]],
    [[10], 0, [0]],
    [[10], Number.NaN, [0]],
  ])("%p of %p", (values, capacity, expected) => {
    expect(capacityWidths(values, capacity)).toEqual(expected)
  })
})
