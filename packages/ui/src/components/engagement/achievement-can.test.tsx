import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { AchievementCan } from "./achievement-can"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>‮evil<script>alert(1)</script>"
const can = <i data-testid="can-slot">can</i>

describe("AchievementCan", () => {
  test("earned shows the can on the tier metal, tier text, date and points", () => {
    const markup = html(
      <AchievementCan can={can} name="First boot" tier="gold" state="earned" points={50} earnedText="Nov 18, 2026" />,
    )
    expect(markup).toContain('data-slot="achievement-can"')
    expect(markup).toContain('data-state="earned"')
    expect(markup).toContain('data-tier="gold"')
    expect(markup).toContain('aria-label="First boot, Earned"')
    expect(markup).toContain("from-tier-gold to-tier-gold-deep")
    expect(markup).toContain('data-testid="can-slot"')
    expect(markup).toContain(">Gold<")
    expect(markup).toContain("Nov 18, 2026")
    expect(markup).toContain("50 points")
    expect(markup).not.toContain('role="meter"')
  })

  test("locked dims the can and clamps progress in a meter", () => {
    const markup = html(
      <AchievementCan can={can} name="Night owl" tier="silver" state="locked" progress={{ value: 40, max: 30 }} />,
    )
    expect(markup).toContain('data-state="locked"')
    expect(markup).toContain("opacity-45 grayscale")
    expect(markup).not.toContain("from-tier-silver")
    expect(markup).toContain('role="meter"')
    expect(markup).toContain('aria-valuenow="30"')
    expect(markup).toContain("30 / 30")
  })

  test("locked without progress says locked", () => {
    const markup = html(
      <AchievementCan name="Night owl" tier="bronze" state="locked" progress={{ value: 1, max: 0 }} />,
    )
    expect(markup).not.toContain('role="meter"')
    expect(markup).toContain(">Locked<")
  })

  test("secret hides the name, description, can and progress", () => {
    const markup = html(
      <AchievementCan
        can={can}
        name="Real name"
        description="Real hint"
        tier="platinum"
        state="secret"
        progress={{ value: 3, max: 5 }}
        labels={{ secretName: "???" }}
      />,
    )
    expect(markup).toContain('data-state="secret"')
    expect(markup).toContain('aria-label="???, Secret"')
    expect(markup).not.toContain("Real name")
    expect(markup).not.toContain("Real hint")
    expect(markup).not.toContain("can-slot")
    expect(markup).not.toContain('role="meter"')
  })

  test("secret shows the hint instead of the description", () => {
    const markup = html(
      <AchievementCan name="Real name" description="Real description" hint="Look up." tier="gold" state="secret" />,
    )
    expect(markup).toContain("Look up.")
    expect(markup).not.toContain("Real description")
  })

  test("hostile text renders as text", () => {
    const markup = html(
      <AchievementCan name={hostile} description={hostile} earnedText={hostile} tier="gold" state="earned" />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain('dir="auto"')
  })

  test("non-finite points and progress become zero", () => {
    const markup = html(
      <AchievementCan
        name="x"
        tier="gold"
        state="locked"
        points={Number.NaN}
        progress={{ value: Number.POSITIVE_INFINITY, max: 10 }}
      />,
    )
    expect(markup).toContain("0 points")
    expect(markup).toContain('aria-valuenow="0"')
  })
})
