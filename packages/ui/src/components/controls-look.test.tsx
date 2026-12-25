import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Button, IconButton } from "./button"
import { Input } from "./input"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Select, SelectTrigger } from "./select"
import { StatusDot } from "./status-dot"
import { Chip, Pill, Tag } from "./tag"

const html = (node: ReactNode) => renderToStaticMarkup(node)

describe("Chip", () => {
  test("is a toggle button with its count", () => {
    const markup = html(
      <Chip pressed count={12}>
        All
      </Chip>,
    )
    expect(markup).toContain('data-slot="chip"')
    expect(markup).toContain('type="button"')
    expect(markup).toContain('aria-pressed="true"')
    expect(markup).toContain('data-slot="chip-count"')
    expect(markup).toContain(">12<")
  })

  test("a zero count still shows, a missing one does not", () => {
    expect(html(<Chip count={0}>Cards</Chip>)).toContain(">0<")
    expect(html(<Chip>Cards</Chip>)).not.toContain("chip-count")
  })

  test("hostile labels are escaped and follow their own direction", () => {
    const markup = html(<Chip pressed={false}>{"<img src=x onerror=alert(1)>‮"}</Chip>)
    expect(markup).not.toContain("<img")
    expect(markup).toContain('dir="auto"')
  })
})

describe("Pill", () => {
  test("a live pill has a hidden pulsing dot", () => {
    const markup = html(
      <Pill tone="agent" live>
        Running
      </Pill>,
    )
    expect(markup).toContain('data-slot="pill-live"')
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain('data-live="true"')
  })

  test("the live dot uses the shared live pulse, not a ping", () => {
    const markup = html(<Pill live>Running</Pill>)
    expect(markup).toContain("animate-live-pulse")
    expect(markup).not.toContain("animate-pulse")
    expect(markup).not.toContain("animate-ping")
  })

  test("pills share the tag corner", () => {
    expect(html(<Pill>Skipped</Pill>)).toContain("rounded-sm")
    expect(html(<Pill>Skipped</Pill>)).not.toContain("rounded-full")
  })
})

describe("Tag", () => {
  test("mono tags use the mono face", () => {
    expect(html(<Tag mono>TEXT</Tag>)).toContain("font-mono")
    expect(html(<Tag>TEXT</Tag>)).not.toContain("font-mono")
  })

  test("md tags take the label size and 14px icons, mono tags stay at 11px", () => {
    const md = html(<Tag>json</Tag>)
    expect(md).toContain("text-label")
    expect(md).toContain("[&amp;_svg]:size-3.5")
    expect(md).toMatch(/\brounded-sm(?!-)/)
    expect(md).toContain("px-1.5 py-px")
    const mono = html(<Tag mono>TEXT</Tag>)
    expect(mono).toContain("text-2xs")
    expect(mono).not.toContain("text-label")
    expect(html(<Tag size="sm">x</Tag>)).toContain("[&amp;_svg]:size-3")
  })
})

describe("Input", () => {
  test("names its variant", () => {
    expect(html(<Input aria-label="Name" />)).toContain('data-variant="default"')
    expect(html(<Input aria-label="Search" variant="search" />)).toContain('data-variant="search"')
  })

  test("the box is 8px, the search field a 7px surface-2 pill of 28px, both with a 3:1 control border", () => {
    expect(html(<Input aria-label="Name" />)).toContain("rounded-md-plus border border-control")
    const search = html(<Input aria-label="Search" variant="search" />)
    expect(search).toContain("min-h-7 rounded-md border border-control bg-surface-2")
    expect(search).not.toContain("inset-ring-transparent")
  })
})

describe("StatusDot", () => {
  test("has no extra ping element", () => {
    const markup = html(<StatusDot status="busy" label="Working" />)
    expect(markup).not.toContain("animate-ping")
    expect(markup.match(/<span/g)?.length).toBe(1)
  })

  test("busy is a 6px agent dot on the live pulse, the rest 7px and still", () => {
    const busy = html(<StatusDot status="busy" label="Working" />)
    expect(busy).toContain("size-1.5")
    expect(busy).toContain("bg-agent")
    expect(busy).toContain("animate-live-pulse")
    const ok = html(<StatusDot status="ok" label="Online" />)
    expect(ok).toContain("size-1.75")
    expect(ok).not.toContain("animate-")
  })
})

describe("Button icons", () => {
  test("text buttons take 14px icons, icon buttons 16px", () => {
    expect(html(<Button>Save</Button>)).toContain("[&amp;_svg]:size-3.5")
    const icon = html(<IconButton label="Add">+</IconButton>)
    expect(icon).toContain("[&amp;_svg]:size-4")
    expect(icon).not.toContain("[&amp;_svg]:size-3.5")
  })
})

describe("Button looks", () => {
  test("flat is the surface button without the press shadow", () => {
    const flat = html(<Button variant="flat">Open</Button>)
    expect(flat).toContain("bg-surface")
    expect(flat).not.toContain("shadow-raise")
    expect(html(<Button>Open</Button>)).toContain("shadow-raise")
  })

  test("neutral is filled with the text colour of the look, without a shadow", () => {
    const neutral = html(<Button variant="neutral">Start</Button>)
    expect(neutral).toContain("bg-foreground text-background")
    expect(neutral).not.toContain("shadow-raise")
    expect(neutral).toContain("--lift:0")
  })

  test("small buttons and small icon buttons round at 6px", () => {
    expect(html(<Button size="sm">Revoke</Button>)).toContain("rounded-sm-plus")
    expect(
      html(
        <IconButton label="Add" size="sm">
          +
        </IconButton>,
      ),
    ).toContain("rounded-sm-plus")
  })

  test("the danger text button is transparent with danger text", () => {
    const markup = html(
      <Button size="sm" variant="danger-ghost">
        Revoke
      </Button>,
    )
    expect(markup).toContain("bg-transparent text-danger")
    expect(markup).not.toContain("shadow-raise")
  })
})

describe("SegmentedControl", () => {
  test("an 8px track around 6px items", () => {
    const markup = html(
      <SegmentedControl aria-label="View" defaultValue="a">
        <SegmentedControlItem value="a">List</SegmentedControlItem>
        <SegmentedControlItem value="b">Grid</SegmentedControlItem>
      </SegmentedControl>,
    )
    expect(markup).toContain("rounded-md-plus bg-hover p-0.5")
    expect(markup).toContain("min-h-6")
    expect(markup).toContain("rounded-sm-plus")
  })
})

describe("SelectTrigger", () => {
  test("the field trigger uses the 12.5px body size", () => {
    const markup = html(
      <Select defaultValue="a">
        <SelectTrigger aria-label="Region" />
      </Select>,
    )
    expect(markup).toContain('data-variant="field"')
    expect(markup).toContain("text-body")
    expect(markup).not.toContain("data-tone")
  })

  test("the pill trigger is a rounded tone chip", () => {
    const markup = html(
      <Select defaultValue="a">
        <SelectTrigger variant="pill" tone="agent" aria-label="Calls" />
      </Select>,
    )
    expect(markup).toContain('data-variant="pill"')
    expect(markup).toContain('data-tone="agent"')
    expect(markup).toContain("rounded-full")
    expect(markup).toContain("bg-agent-soft text-agent")
    expect(markup).not.toMatch(/[\s"]w-full/)
  })
})

describe("RadioGroup variants", () => {
  test("rows are whole-row radios named by their label and described by their description", () => {
    const markup = html(
      <RadioGroup aria-label="Pickup point" variant="row" defaultValue="a">
        <RadioGroupItem value="a" label="North" description="0.4 km" />
        <RadioGroupItem value="b" label="South" />
      </RadioGroup>,
    )
    expect(markup).toContain('data-variant="row"')
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toContain("min-h-12")
    expect(markup).toContain("not-first:border-t")
    expect(markup).toContain('data-slot="radio-group-indicator"')
    expect(markup).toMatch(/role="radio"[^>]*aria-labelledby="[^"]+-label"/)
    expect(markup).toMatch(/aria-describedby="[^"]+-description"/)
    expect(markup).not.toContain("<label")
  })

  test("cards are whole-card radios with the indicator at the end and a meta line", () => {
    const markup = html(
      <RadioGroup aria-label="Resolver" variant="card" defaultValue="a">
        <RadioGroupItem value="a" label="System" description="dns.example.net" meta="No filtering" />
      </RadioGroup>,
    )
    expect(markup).toContain('data-variant="card"')
    expect(markup).toContain("rounded-2xl bg-surface")
    expect(markup).toContain('data-slot="radio-group-meta"')
    expect(markup.indexOf("System")).toBeLessThan(markup.indexOf("radio-group-indicator"))
  })

  test("hostile labels in rows are escaped and keep their own direction", () => {
    const markup = html(
      <RadioGroup aria-label="Pickup point" variant="row">
        <RadioGroupItem value="a" label={"<img src=x onerror=alert(1)>\u202e"} />
      </RadioGroup>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).toContain('dir="auto"')
  })
})
