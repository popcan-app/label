import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Callout } from "./callout"
import { MoreMenu } from "./more-menu"
import { NeedsYouCard, NeedsYouItem } from "./needs-you"
import { ExitTag } from "./network/exit-tag"
import { RuleChip } from "./network/rule-chip"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import { SectionHeading } from "./section-heading"
import { SettingsSelect, settingsSelectOptions } from "./settings/settings-select"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>‮evil<script>x</script>"

const icon = <svg />
const blockButton = <button type="button">Block</button>
const addButton = <button type="button">Add</button>
const preferred = <span>Preferred</span>
const editItems = [{ id: "a", label: "Edit", onSelect: noop }]

function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
}

describe("Callout", () => {
  test("is a note with a tone, a decorative icon, title, body and actions", () => {
    const markup = html(
      <Callout tone="danger" icon={icon} title="Looks like phishing" actions={blockButton}>
        The link points elsewhere.
      </Callout>,
    )
    expect(markup).toContain('data-slot="callout"')
    expect(markup).toContain('data-tone="danger"')
    expect(markup).toContain('role="note"')
    expect(markup).toMatch(/data-slot="callout-icon" aria-hidden="true"/)
    expect(markup).toContain("Looks like phishing")
    expect(markup).toContain('data-slot="callout-description"')
    expect(markup).toContain('data-slot="callout-actions"')
  })

  test("defaults to info and leaves out what is not given", () => {
    const markup = html(<Callout>Only a body</Callout>)
    expect(markup).toContain('data-tone="info"')
    expect(markup).not.toContain("callout-icon")
    expect(markup).not.toContain("callout-title")
    expect(markup).not.toContain("callout-actions")
  })

  test("a code title uses mono tabular figures", () => {
    const markup = html(<Callout title="482 913" titleStyle="code" />)
    expect(markup).toMatch(/data-slot="callout-title"[^>]*font-mono[^>]*tabular-nums/)
  })

  test("takes a role, so an urgent message can be an alert", () => {
    expect(html(<Callout role="alert">Now</Callout>)).toContain('role="alert"')
  })

  test("renders hostile text as text", () => {
    const markup = html(<Callout title={hostile}>{hostile}</Callout>)
    expectEscaped(markup)
    expect(markup).toContain('dir="auto"')
  })
})

describe("NeedsYouCard", () => {
  test("is a button with its tone, value, title and action", () => {
    const markup = html(
      <NeedsYouCard tone="warn" icon={icon} value="42 min" title="Parking" action="Extend" onClick={noop} />,
    )
    expect(markup).toMatch(/^<button data-slot="needs-you-card" data-tone="warn" type="button"/)
    expect(markup).toContain("42 min")
    expect(markup).toContain('title="Parking"')
    expect(markup).toContain("Extend")
    expect(markup).toMatch(/data-slot="needs-you-card-icon" aria-hidden="true"/)
  })

  test("leaves out value and action when not given", () => {
    const markup = html(<NeedsYouCard icon={icon} title="Plain" />)
    expect(markup).not.toContain("needs-you-card-value")
    expect(markup).not.toContain("needs-you-card-action")
    expect(markup).toContain('data-tone="agent"')
  })

  test("renders hostile text as text", () => {
    expectEscaped(html(<NeedsYouCard icon={icon} title={hostile} value={hostile} action={hostile} />))
  })
})

describe("NeedsYouItem", () => {
  test("is a button row with title, sender and time", () => {
    const markup = html(<NeedsYouItem icon={icon} title="Allow a payment step?" from="Agent" time="14:12" />)
    expect(markup).toContain('data-slot="needs-you-item"')
    expect(markup).toContain('type="button"')
    expect(markup).toContain('title="Allow a payment step?"')
    expect(markup).toContain("Agent")
    expect(markup).toContain("14:12")
  })

  test("renders hostile text as text", () => {
    expectEscaped(html(<NeedsYouItem icon={icon} title={hostile} from={hostile} />))
  })
})

describe("MoreMenu", () => {
  test("renders a labelled icon trigger that opens a menu", () => {
    const markup = html(<MoreMenu label="More" items={editItems} />)
    expect(markup).toContain('aria-label="More"')
    expect(markup).toContain('aria-haspopup="menu"')
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).not.toContain("Edit")
  })

  test("passes disabled to the trigger", () => {
    expect(html(<MoreMenu label="More" disabled />)).toMatch(/<button[^>]*disabled=""/)
  })
})

describe("SectionHeading", () => {
  test("renders a heading with a trailing action", () => {
    const markup = html(<SectionHeading title="Needs you" action={addButton} />)
    expect(markup).toContain('data-slot="section-heading"')
    expect(markup).toMatch(/<h3[^>]*title="Needs you"[^>]*>Needs you<\/h3>/)
    expect(markup).toContain('data-slot="section-heading-action"')
  })

  test("takes the heading level, id and variant", () => {
    const markup = html(<SectionHeading title="Cards" as="h2" headingId="cards" variant="title" />)
    expect(markup).toContain('<h2 id="cards"')
    expect(markup).toContain('data-variant="title"')
    expect(markup).not.toContain("section-heading-action")
  })

  test("renders hostile text as text", () => {
    expectEscaped(html(<SectionHeading title={hostile} />))
  })
})

describe("settingsSelectOptions", () => {
  test("normalises strings, drops empty and repeated values", () => {
    expect(settingsSelectOptions(["a", { value: "b", label: "B" }, "a", "", { value: "", label: "x" }])).toEqual([
      { value: "a", label: "a" },
      { value: "b", label: "B" },
    ])
  })
})

describe("SettingsSelect", () => {
  test("is a labelled select trigger showing the value", () => {
    const markup = html(<SettingsSelect label="Language" defaultValue="English" options={["English", "Deutsch"]} />)
    expect(markup).toContain('data-slot="settings-select"')
    expect(markup).toContain('aria-label="Language"')
    expect(markup).toContain('role="combobox"')
  })

  test("marks itself invalid and disabled", () => {
    const markup = html(<SettingsSelect label="Period" options={["1 day"]} invalid disabled />)
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain('disabled=""')
  })
})

describe("ExitTag", () => {
  test("is a pill with a hidden icon and a truncated label", () => {
    const markup = html(<ExitTag label="Direct" tone="ok" icon={icon} />)
    expect(markup).toContain('data-slot="exit-tag"')
    expect(markup).toContain('data-tone="ok"')
    expect(markup).toContain('title="Direct"')
    expect(markup).toContain("min-h-6")
    expect(markup).toContain('aria-hidden="true"')
  })

  test("renders hostile text as text", () => {
    expectEscaped(html(<ExitTag label={hostile} />))
  })
})

describe("RuleChip", () => {
  test("shows the condition kind and its value", () => {
    const markup = html(<RuleChip label="App" value="StreamBox" icon={icon} />)
    expect(markup).toContain('data-slot="rule-chip"')
    expect(markup).toContain(">App<")
    expect(markup).toMatch(/<b[^>]*title="StreamBox"[^>]*>StreamBox<\/b>/)
  })

  test("renders hostile text as text", () => {
    expectEscaped(html(<RuleChip label={hostile} value={hostile} />))
  })
})

describe("RadioGroupItem end", () => {
  test("a row item with end shows it in place of the ring", () => {
    const markup = html(
      <RadioGroup aria-label="Pickup" variant="row" defaultValue="a">
        <RadioGroupItem value="a" label="North" end={preferred} />
        <RadioGroupItem value="b" label="South" />
      </RadioGroup>,
    )
    expect(markup.match(/data-slot="radio-group-end"/g)?.length).toBe(1)
    expect(markup.match(/data-slot="radio-group-indicator"/g)?.length).toBe(1)
    expect(markup).toContain("Preferred")
  })

  test("a card item with end shows it in place of the ring", () => {
    const markup = html(
      <RadioGroup aria-label="Resolver" variant="card" defaultValue="a">
        <RadioGroupItem value="a" label="System" end={preferred} />
      </RadioGroup>,
    )
    expect(markup).toContain('data-slot="radio-group-end"')
    expect(markup).not.toContain('data-slot="radio-group-indicator"')
  })

  test("items without end keep the ring", () => {
    const markup = html(
      <RadioGroup aria-label="Resolver" variant="row">
        <RadioGroupItem value="a" label="System" />
      </RadioGroup>,
    )
    expect(markup).not.toContain("radio-group-end")
    expect(markup).toContain('data-slot="radio-group-indicator"')
  })
})
